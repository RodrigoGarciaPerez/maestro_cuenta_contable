#!/usr/bin/env node
// sa-init-project.js — Initialize a `.siesa-project` file that consolidates observability
// metrics across multiple sub-repos belonging to the same logical project.
//
// Why this exists:
//   sa-emit.js derives `project_id` from `git remote get-url origin` by default. For projects
//   split across docs/backend/frontend sub-repos (each with a different remote), the same
//   logical project ends up fragmented in GCP under several `project_id` values. A
//   `.siesa-project` file placed in a parent directory above all sub-repos lets sa-emit.js
//   collapse them under one consistent slug.
//
// Two modes:
//   --detect                       Inspect the cwd, propose a logical slug and list candidate
//                                  parent directories. Outputs a single JSON object to stdout.
//   --write --slug <s> --dir <d>   Write `<d>/.siesa-project` with `<s>` as its only line.
//                                  Outputs a JSON status object. Refuses to overwrite unless
//                                  `--force` is passed.
//
// Exit codes:
//   0  Success (detect produced a proposal OR write succeeded)
//   1  Argument / usage error
//   2  Detection completed but no action is required (single-repo, no remote, already
//      configured) — the JSON `status` field explains which case
//   3  Write failed (target exists without --force, permission error, etc.)

'use strict'

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

function parseArgs(argv) {
  const out = {}
  let i = 0
  while (i < argv.length) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const key = a.slice(2)
      const next = argv[i + 1]
      if (next !== undefined && !next.startsWith('--')) {
        out[key] = next
        i += 2
      } else {
        out[key] = true
        i += 1
      }
    } else {
      i += 1
    }
  }
  return out
}

function emit(obj) {
  process.stdout.write(JSON.stringify(obj, null, 2) + '\n')
}

function tryExec(cmd, opts) {
  try {
    return execSync(cmd, Object.assign({ encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }, opts || {})).trim()
  } catch (_) {
    return null
  }
}

// Parse a `.siesa-project` file body. Preferred format is `project_id=<slug>` (one key=value
// line, optional `#` comments). For backward compatibility a bare slug on its own line is
// also accepted. Returns the resolved slug, or null if nothing usable was found.
function parseSiesaProject(content) {
  if (!content) return null
  let firstBare = null
  for (const raw of content.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq !== -1) {
      const key = line.slice(0, eq).trim()
      const val = line.slice(eq + 1).trim()
      if (key === 'project_id' && val) return val
      continue
    }
    if (firstBare === null) firstBare = line
  }
  return firstBare
}

// Walk up from `startDir` looking for an existing `.siesa-project`. Returns
// { path, value } of the first match found, or null.
function findExistingSiesaProject(startDir) {
  let cur = path.resolve(startDir)
  for (let i = 0; i < 40; i++) {
    const candidate = path.join(cur, '.siesa-project')
    if (fs.existsSync(candidate)) {
      try {
        const value = parseSiesaProject(fs.readFileSync(candidate, 'utf8'))
        return { path: candidate, value }
      } catch (_) {
        return { path: candidate, value: null }
      }
    }
    const parent = path.dirname(cur)
    if (parent === cur) return null
    cur = parent
  }
  return null
}

// Parse `<org>/<repo>` from a git remote URL. Returns { org, repo } or null.
function parseRemote(url) {
  if (!url) return null
  const m = url.match(/[:/]([^/:]+)\/([^/:]+?)(?:\.git)?$/)
  if (!m) return null
  return { org: m[1], repo: m[2] }
}

// Apply the Siesa multi-repo naming convention to derive a logical slug.
//
//   business-pos-backend-pdv        → pos-pdv
//   business-pos-docs-tomapedido    → pos-tomapedido
//   foo-frontend-bar                → foo-bar
//
// Returns { matched: true, slug, module, role, rest } if the convention applies,
// or { matched: false } if the repo name has no docs|backend|frontend segment.
function deriveLogicalSlug(repoName) {
  if (!repoName) return { matched: false }
  const parts = repoName.split('-')
  const roleIdx = parts.findIndex(p => p === 'docs' || p === 'backend' || p === 'frontend')
  if (roleIdx === -1) return { matched: false }

  // Drop a leading "business-" prefix if present — it is an organizational marker, not
  // part of the logical project name.
  const cleaned = parts[0] === 'business' ? parts.slice(1) : parts.slice()
  const adjustedRoleIdx = parts[0] === 'business' ? roleIdx - 1 : roleIdx
  if (adjustedRoleIdx < 0) return { matched: false }

  const role = cleaned[adjustedRoleIdx]
  const before = cleaned.slice(0, adjustedRoleIdx)
  const after = cleaned.slice(adjustedRoleIdx + 1)
  if (before.length === 0 || after.length === 0) return { matched: false }

  const slug = before.concat(after).join('-')
  return {
    matched: true,
    slug,
    module: before.join('-'),
    role,
    rest: after.join('-'),
  }
}

function listParentCandidates(gitRoot) {
  const candidates = []
  let cur = path.resolve(gitRoot)
  const labels = [
    'git root',
    '1 level up',
    '2 levels up (typical parent of docs/apps/)',
    '3 levels up',
    '4 levels up',
  ]
  for (let i = 0; i < labels.length; i++) {
    candidates.push({ path: cur, label: labels[i], levelsUp: i })
    const parent = path.dirname(cur)
    if (parent === cur) break
    cur = parent
  }
  return candidates
}

function runDetect() {
  const cwd = process.cwd()
  const gitRoot = tryExec('git rev-parse --show-toplevel')
  if (!gitRoot) {
    emit({
      status: 'no-git-repo',
      message: 'The current directory is not inside a git repository. .siesa-project resolution relies on walking up from a git-tracked sub-repo, so initializing here is unlikely to help.',
      cwd,
    })
    process.exit(2)
  }

  const remoteUrl = tryExec('git remote get-url origin')
  const remoteParsed = parseRemote(remoteUrl)
  const repoName = remoteParsed ? remoteParsed.repo : null

  const existing = findExistingSiesaProject(gitRoot)
  if (existing) {
    emit({
      status: 'already-configured',
      message: 'A .siesa-project file already exists above this repo. sa-emit.js will use it as-is.',
      git_root: gitRoot,
      remote_url: remoteUrl,
      existing_siesa_project: existing,
    })
    process.exit(2)
  }

  if (!remoteUrl) {
    emit({
      status: 'no-remote',
      message: 'This repo has no `origin` remote. Without it sa-emit.js falls back to "unknown" — set up a remote or pass --slug to write a .siesa-project manually.',
      git_root: gitRoot,
    })
    process.exit(2)
  }

  const derived = deriveLogicalSlug(repoName)

  if (!derived.matched) {
    // Single-repo project: still write a `.siesa-project` so the project_id is explicit
    // and self-documented. The slug is derived from the repo name, sanitized to kebab-case,
    // and the file lands at the git root of the current project.
    const singleRepoSlug = (repoName || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
    if (!singleRepoSlug || !/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(singleRepoSlug)) {
      emit({
        status: 'no-remote',
        message: 'Could not derive a valid kebab-case slug from the repo name. Pass --slug explicitly to write a .siesa-project.',
        git_root: gitRoot,
        remote_url: remoteUrl,
        remote_repo: repoName,
      })
      process.exit(2)
    }
    emit({
      status: 'ready',
      message: 'Single-repo project detected. The .siesa-project file will be written at the git root with a slug derived from the repo name.',
      git_root: gitRoot,
      remote_url: remoteUrl,
      remote_repo: repoName,
      convention_match: false,
      proposed_slug: singleRepoSlug,
      convention_breakdown: null,
      parent_candidates: [{ path: gitRoot, label: 'git root', levelsUp: 0 }],
      recommended_dir: gitRoot,
      fallback_project_id: remoteParsed ? `${remoteParsed.org}/${remoteParsed.repo}` : null,
      next_step_example: `node sa-init-project.js --write --slug "${singleRepoSlug}" --dir "${gitRoot}"`,
    })
    process.exit(0)
  }

  const candidates = listParentCandidates(gitRoot)
  // For the multi-repo convention the typical layout is:
  //   <parent>/docs/         (git remote: business-pos-docs-pdv)
  //   <parent>/apps/backend/ (git remote: business-pos-backend-pdv)
  //   <parent>/apps/frontend/(git remote: business-pos-frontend-pdv)
  // The git root for backend/frontend sits 2 levels under <parent>; for docs it sits 1 level
  // under. We surface both as the recommended choice and let the user pick.
  const recommendedLevels = derived.role === 'docs' ? 1 : 2
  const recommended = candidates.find(c => c.levelsUp === recommendedLevels) || candidates[candidates.length - 1]

  emit({
    status: 'ready',
    message: 'Multi-repo convention detected. Pick the parent directory that contains every sub-repo of this logical project, then re-run with --write.',
    git_root: gitRoot,
    remote_url: remoteUrl,
    remote_repo: repoName,
    convention_match: true,
    proposed_slug: derived.slug,
    convention_breakdown: {
      module: derived.module,
      role: derived.role,
      rest: derived.rest,
    },
    parent_candidates: candidates,
    recommended_dir: recommended.path,
    next_step_example: `node sa-init-project.js --write --slug "${derived.slug}" --dir "${recommended.path}"`,
  })
  process.exit(0)
}

function runWrite(args) {
  const slug = args['slug']
  const dir = args['dir']
  const force = Boolean(args['force'])

  if (!slug || typeof slug !== 'string') {
    console.error('Error: --slug "<value>" is required for --write')
    process.exit(1)
  }
  if (!dir || typeof dir !== 'string') {
    console.error('Error: --dir "<path>" is required for --write')
    process.exit(1)
  }

  const normalizedSlug = slug.trim()
  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(normalizedSlug)) {
    console.error(`Error: slug "${normalizedSlug}" must be lowercase letters, digits and dashes (e.g. "pos-pdv"). No spaces, no uppercase, no leading/trailing dash.`)
    process.exit(1)
  }

  const resolvedDir = path.resolve(dir)
  if (!fs.existsSync(resolvedDir) || !fs.statSync(resolvedDir).isDirectory()) {
    console.error(`Error: directory does not exist: ${resolvedDir}`)
    process.exit(3)
  }

  const target = path.join(resolvedDir, '.siesa-project')
  if (fs.existsSync(target) && !force) {
    let current = null
    try { current = parseSiesaProject(fs.readFileSync(target, 'utf8')) } catch (_) {}
    emit({
      status: 'exists',
      message: '.siesa-project already exists at this location. Pass --force to overwrite.',
      path: target,
      current_value: current,
      requested_slug: normalizedSlug,
    })
    process.exit(3)
  }

  try {
    fs.writeFileSync(target, `project_id=${normalizedSlug}\n`, { encoding: 'utf8' })
  } catch (err) {
    emit({ status: 'error', message: `Failed to write ${target}: ${err.message}` })
    process.exit(3)
  }

  emit({
    status: 'written',
    message: `Wrote ${target}. sa-emit.js will now report project_id="${normalizedSlug}" from anywhere inside ${resolvedDir}.`,
    path: target,
    slug: normalizedSlug,
    parent_dir: resolvedDir,
  })
  process.exit(0)
}

const args = parseArgs(process.argv.slice(2))

if (args['write']) {
  runWrite(args)
} else {
  // --detect is the default mode. Treat any other invocation as a detection request.
  runDetect()
}
