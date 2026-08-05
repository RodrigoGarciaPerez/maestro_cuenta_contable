#!/usr/bin/env node
// sa-init-devops.js — Bootstrap the DevOps workspace and commands in Siesa-Agents.
//
// In one invocation the script:
//   1. Clones (or pulls) business-shared-deploy into `_siesa-agents/devops/`.
//   2. Detects conflicts: for each upstream `.claude/commands/*.md` and
//      `.github/workflows/*.yml`, compares to the local copy in Siesa-Agents. If any local
//      file differs from upstream and no policy flag was passed, aborts with `status:
//      "conflicts"` and lists the conflicting items so the caller can ask the user how to
//      resolve them.
//   3. If there are no conflicts, or the caller passed `--take-upstream` / `--keep-local`
//      / `--keep-local=<csv>`, moves the upstream files into Siesa-Agents according to the
//      policy and deletes the `.claude/` and `.github/` directories from the clone.
//   4. Mirrors the cleaned working tree to `siesa-agents/devops/`.
//
// Conflict policy flags (mutually exclusive):
//   --take-upstream            Overwrite all conflicting local files with the upstream copy.
//   --keep-local               Keep every local file as-is. Only create files that are
//                              entirely new in upstream.
//   --keep-local=<csv>         Keep these specific files (comma-separated names) local;
//                              overwrite the rest. Example:
//                              --keep-local=flow-aplicar.md,infra-pipeline-qa.yml
//
// Idempotency: between runs the clone's `.claude/` and `.github/` directories are gone from
// the working tree but still tracked in upstream HEAD. The script restores those paths
// (`git checkout HEAD -- .claude .github`) before the pull so it doesn't fail on
// "uncommitted deletions". The move-and-delete cycle then repeats.
//
// Modes:
//   <no args> or --clone   Default. Clone or update, detect conflicts, abort if any,
//                          otherwise move + delete + mirror.
//   --check                Read-only. Report the current state without mutating.
//   --mirror-only          Skip the git + move steps; rebuild the mirror from the
//                          current clone.
//
// Exit codes:
//   0  Success
//   1  Argument or usage error
//   2  No-op (--check on a clean state)
//   3  Git or filesystem mutation failed
//   4  Conflicts detected; the caller should ask the user and re-run with a policy flag.

'use strict'

const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

const REMOTE_URL = 'https://github.com/SiesaTeams/business-shared-deploy.git'
const REMOTE_NAME = 'origin'
const DEFAULT_BRANCH = 'main'

function parseArgs(argv) {
  const out = { _keepLocalList: null }
  for (const a of argv) {
    if (!a.startsWith('--')) continue
    const eq = a.indexOf('=')
    if (eq === -1) {
      out[a.slice(2)] = true
    } else {
      const key = a.slice(2, eq)
      const val = a.slice(eq + 1)
      out[key] = val
      if (key === 'keep-local') {
        out._keepLocalList = val.split(',').map(s => s.trim()).filter(Boolean)
      }
    }
  }
  return out
}

function emit(obj) {
  process.stdout.write(JSON.stringify(obj, null, 2) + '\n')
}

function findProjectRoot(startDir) {
  let cur = path.resolve(startDir)
  for (let i = 0; i < 40; i++) {
    if (fs.existsSync(path.join(cur, '_siesa-agents')) && fs.existsSync(path.join(cur, 'siesa-agents'))) {
      return cur
    }
    const parent = path.dirname(cur)
    if (parent === cur) return null
    cur = parent
  }
  return null
}

function tryGit(args, cwd) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' })
  return {
    ok: r.status === 0,
    code: r.status,
    stdout: (r.stdout || '').trim(),
    stderr: (r.stderr || '').trim(),
  }
}

function isGitWorkingTree(dir) {
  if (!fs.existsSync(path.join(dir, '.git'))) return false
  const r = tryGit(['rev-parse', '--show-toplevel'], dir)
  return r.ok && path.resolve(r.stdout) === path.resolve(dir)
}

function currentRemoteUrl(dir) {
  const r = tryGit(['remote', 'get-url', REMOTE_NAME], dir)
  return r.ok ? r.stdout : null
}

function rmDirSafe(dir) {
  fs.rmSync(dir, { recursive: true, force: true })
}

function copyTreeWithoutGit(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true })
  const entries = fs.readdirSync(srcDir, { withFileTypes: true })
  for (const ent of entries) {
    if (ent.name === '.git') continue
    const srcPath = path.join(srcDir, ent.name)
    const destPath = path.join(destDir, ent.name)
    if (ent.isDirectory()) {
      copyTreeWithoutGit(srcPath, destPath)
    } else if (ent.isFile()) {
      fs.copyFileSync(srcPath, destPath)
    } else if (ent.isSymbolicLink()) {
      const target = fs.readlinkSync(srcPath)
      try { fs.symlinkSync(target, destPath) } catch (_) { /* Windows may need elevated perms */ }
    }
  }
}

// Compare two files for equality, normalizing CRLF→LF so Windows line-ending quirks don't
// create spurious conflicts. Returns true if both files have the same logical content.
function filesEqual(a, b) {
  if (!fs.existsSync(a) || !fs.existsSync(b)) return false
  try {
    const ba = fs.readFileSync(a).toString('utf8').replace(/\r\n/g, '\n')
    const bb = fs.readFileSync(b).toString('utf8').replace(/\r\n/g, '\n')
    return ba === bb
  } catch (_) {
    return false
  }
}

function refreshMirror(sourceDir, mirrorDir, status) {
  const hadMirror = fs.existsSync(mirrorDir)
  if (hadMirror) rmDirSafe(mirrorDir)
  copyTreeWithoutGit(sourceDir, mirrorDir)
  status.mirror_refreshed = true
  status.mirror_dir = mirrorDir
  status.mirror_existed_before = hadMirror
}

// Decide what to do with a single upstream item given the policy flags and the local state.
// Returns one of: 'create' (no local copy yet), 'identical' (already matches upstream),
// 'conflict' (differs and no policy says how to resolve), 'overwrite' (differs but policy
// resolves it as upstream-wins), 'keep-local' (differs but policy says keep local).
function decideAction(name, upstreamPath, localPaths, policy) {
  const anyLocalExists = localPaths.some(p => fs.existsSync(p))
  if (!anyLocalExists) return 'create'

  // If every local copy matches upstream, nothing to do.
  if (localPaths.every(p => filesEqual(p, upstreamPath))) return 'identical'

  // At least one local copy differs from upstream — this is a conflict.
  if (policy.keepLocalAll) return 'keep-local'
  if (policy.keepLocalList && policy.keepLocalList.includes(name)) return 'keep-local'
  if (policy.takeUpstream) return 'overwrite'
  return 'conflict'
}

// MOVE `<sourceDir>/.claude/commands/*.md` into Siesa-Agents `.claude/commands/` (and
// `claude/commands/`) according to the policy. Records conflicts in status.command_conflicts;
// the caller checks that before any mutation happens.
function planAndApplyCommands(sourceDir, projectRoot, status, policy, dryRun) {
  const srcCommandsDir = path.join(sourceDir, '.claude', 'commands')
  status.commands_created = []
  status.commands_overwritten = []
  status.commands_kept_local = []
  status.commands_unchanged = []
  status.command_conflicts = []

  if (!fs.existsSync(srcCommandsDir)) {
    status.commands_source_missing = true
    return
  }

  const dstA = path.join(projectRoot, '.claude', 'commands')
  const dstB = path.join(projectRoot, 'claude', 'commands')

  for (const entry of fs.readdirSync(srcCommandsDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue
    if (!entry.name.endsWith('.md')) continue

    const srcCommand = path.join(srcCommandsDir, entry.name)
    const dstCommandA = path.join(dstA, entry.name)
    const dstCommandB = path.join(dstB, entry.name)

    const action = decideAction(entry.name, srcCommand, [dstCommandA, dstCommandB], policy)

    if (action === 'conflict') {
      status.command_conflicts.push(entry.name)
      continue
    }
    if (action === 'identical') {
      status.commands_unchanged.push(entry.name)
      continue
    }
    if (dryRun) continue

    if (action === 'create' || action === 'overwrite') {
      fs.mkdirSync(dstA, { recursive: true })
      fs.mkdirSync(dstB, { recursive: true })
      fs.copyFileSync(srcCommand, dstCommandA)
      fs.copyFileSync(srcCommand, dstCommandB)
      if (action === 'create') status.commands_created.push(entry.name)
      else status.commands_overwritten.push(entry.name)
    } else if (action === 'keep-local') {
      status.commands_kept_local.push(entry.name)
    }
  }
}

function planAndApplyWorkflows(sourceDir, projectRoot, status, policy, dryRun) {
  const srcDir = path.join(sourceDir, '.github', 'workflows')
  status.workflows_created = []
  status.workflows_overwritten = []
  status.workflows_kept_local = []
  status.workflows_unchanged = []
  status.workflow_conflicts = []

  if (!fs.existsSync(srcDir)) {
    status.workflows_source_missing = true
    return
  }

  const dstDir = path.join(projectRoot, '.github', 'workflows')

  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue
    if (!(entry.name.endsWith('.yml') || entry.name.endsWith('.yaml'))) continue

    const srcFile = path.join(srcDir, entry.name)
    const dstFile = path.join(dstDir, entry.name)

    const action = decideAction(entry.name, srcFile, [dstFile], policy)

    if (action === 'conflict') {
      status.workflow_conflicts.push(entry.name)
      continue
    }
    if (action === 'identical') {
      status.workflows_unchanged.push(entry.name)
      continue
    }
    if (dryRun) continue

    if (action === 'create' || action === 'overwrite') {
      fs.mkdirSync(dstDir, { recursive: true })
      fs.copyFileSync(srcFile, dstFile)
      if (action === 'create') status.workflows_created.push(entry.name)
      else status.workflows_overwritten.push(entry.name)
    } else if (action === 'keep-local') {
      status.workflows_kept_local.push(entry.name)
    }
  }
}

// After a successful apply (no conflicts left), wipe the .claude/ and .github/ directories
// from the clone working tree. These remain tracked in upstream HEAD; restoreClonePaths()
// brings them back before the next pull.
function cleanCloneDirs(sourceDir) {
  for (const sub of ['.claude', '.github']) {
    const p = path.join(sourceDir, sub)
    if (fs.existsSync(p)) rmDirSafe(p)
  }
}

// Before pulling, restore `.claude/` and `.github/` paths in the clone working tree.
// They are tracked in HEAD but get wiped at the end of every run. Without this restore,
// `git pull --ff-only` would refuse to proceed because the working tree has uncommitted
// deletions. `git checkout HEAD -- .claude .github` is a no-op if the paths already exist.
function restoreClonePaths(sourceDir) {
  tryGit(['checkout', 'HEAD', '--', '.claude', '.github'], sourceDir)
}

function resolveTargets(projectRoot) {
  return {
    sourceDir: path.join(projectRoot, '_siesa-agents', 'devops'),
    mirrorDir: path.join(projectRoot, 'siesa-agents', 'devops'),
  }
}

function buildPolicy(args) {
  // Both --keep-local with no value (`--keep-local` alone, no `=`) AND with a value (`--keep-local=...`)
  // need to be distinguished. parseArgs sets out['keep-local'] = true when no `=`, and = '<value>' when there is.
  const keepLocalArg = args['keep-local']
  return {
    takeUpstream: Boolean(args['take-upstream']),
    keepLocalAll: keepLocalArg === true,                       // bare `--keep-local`
    keepLocalList: Array.isArray(args._keepLocalList) ? args._keepLocalList : null,
  }
}

function validatePolicy(policy, status) {
  const setCount = [policy.takeUpstream, policy.keepLocalAll, policy.keepLocalList !== null].filter(Boolean).length
  if (setCount > 1) {
    status.status = 'error'
    status.message = 'Conflicting flags: pass at most one of --take-upstream, --keep-local, --keep-local=<csv>.'
    return false
  }
  return true
}

function runCheck(projectRoot) {
  const { sourceDir, mirrorDir } = resolveTargets(projectRoot)
  const state = {
    status: 'unknown',
    project_root: projectRoot,
    source_dir: sourceDir,
    mirror_dir: mirrorDir,
    remote_url: REMOTE_URL,
  }

  if (!fs.existsSync(sourceDir)) {
    state.status = 'missing'
    state.message = `${sourceDir} does not exist. Run without --check to clone ${REMOTE_URL}.`
    emit(state)
    return 2
  }

  if (!isGitWorkingTree(sourceDir)) {
    state.status = 'invalid-source'
    state.message = `${sourceDir} exists but is not a git working tree. Move it aside or delete it manually before re-running this skill.`
    emit(state)
    return 3
  }

  const actualRemote = currentRemoteUrl(sourceDir)
  state.actual_remote_url = actualRemote
  if (actualRemote !== REMOTE_URL) {
    state.status = 'wrong-remote'
    state.message = `${sourceDir} is a git clone but its origin points at ${actualRemote} (expected ${REMOTE_URL}). Move it aside manually before re-running.`
    emit(state)
    return 3
  }

  state.mirror_exists = fs.existsSync(mirrorDir)
  state.clone_has_claude_dir = fs.existsSync(path.join(sourceDir, '.claude'))
  state.clone_has_github_dir = fs.existsSync(path.join(sourceDir, '.github'))

  // Dry-run conflict detection so callers can preview before running default mode.
  restoreClonePaths(sourceDir)
  const policy = { takeUpstream: false, keepLocalAll: false, keepLocalList: null }
  planAndApplyCommands(sourceDir, projectRoot, state, policy, true)
  planAndApplyWorkflows(sourceDir, projectRoot, state, policy, true)

  state.status = 'already-cloned'
  const conflictCount = state.command_conflicts.length + state.workflow_conflicts.length
  state.message = `${sourceDir} is a clean clone of ${REMOTE_URL}. ${conflictCount} conflict(s) would be raised by a default run.`
  emit(state)
  return 0
}

function runClone(projectRoot, mirrorOnly, args) {
  const { sourceDir, mirrorDir } = resolveTargets(projectRoot)
  const status = {
    status: 'unknown',
    project_root: projectRoot,
    source_dir: sourceDir,
    mirror_dir: mirrorDir,
    remote_url: REMOTE_URL,
  }

  const policy = buildPolicy(args)
  status.policy = {
    take_upstream: policy.takeUpstream,
    keep_local_all: policy.keepLocalAll,
    keep_local_list: policy.keepLocalList,
  }
  if (!validatePolicy(policy, status)) {
    emit(status)
    return 1
  }

  const sourceExists = fs.existsSync(sourceDir)

  if (mirrorOnly) {
    if (!sourceExists) {
      status.status = 'error'
      status.message = `--mirror-only requested but ${sourceDir} does not exist yet.`
      emit(status)
      return 3
    }
    refreshMirror(sourceDir, mirrorDir, status)
    status.status = 'mirror-refreshed'
    status.message = `Refreshed ${mirrorDir} from ${sourceDir} (skipped git + move steps).`
    emit(status)
    return 0
  }

  // --- Path 1: source dir does not exist → clone fresh ---
  if (!sourceExists) {
    fs.mkdirSync(path.dirname(sourceDir), { recursive: true })
    const r = tryGit(['clone', '--branch', DEFAULT_BRANCH, REMOTE_URL, sourceDir], path.dirname(sourceDir))
    if (!r.ok) {
      status.status = 'clone-failed'
      status.message = `git clone failed: ${r.stderr || r.stdout || 'unknown error'}`
      emit(status)
      return 3
    }
    return finalizeMoveAndMirror(sourceDir, projectRoot, mirrorDir, status, policy, 'cloned')
  }

  // --- Path 2: source exists, validate it's the right clone ---
  if (!isGitWorkingTree(sourceDir)) {
    status.status = 'invalid-source'
    status.message = `${sourceDir} exists but is not a git working tree. Move it aside or delete it manually before re-running.`
    emit(status)
    return 3
  }

  const actualRemote = currentRemoteUrl(sourceDir)
  status.actual_remote_url = actualRemote
  if (actualRemote !== REMOTE_URL) {
    status.status = 'wrong-remote'
    status.message = `${sourceDir} is a git clone but origin points at ${actualRemote}. Expected ${REMOTE_URL}. Move it aside manually before re-running.`
    emit(status)
    return 3
  }

  // --- Path 3: existing clean clone → restore .claude/.github + fetch + pull --ff-only ---
  restoreClonePaths(sourceDir)

  const fetchR = tryGit(['fetch', REMOTE_NAME, DEFAULT_BRANCH, '--prune'], sourceDir)
  if (!fetchR.ok) {
    status.status = 'fetch-failed'
    status.message = `git fetch failed: ${fetchR.stderr || fetchR.stdout || 'unknown error'}`
    emit(status)
    return 3
  }

  const beforeR = tryGit(['rev-parse', 'HEAD'], sourceDir)
  const before = beforeR.ok ? beforeR.stdout : null

  const checkoutR = tryGit(['checkout', DEFAULT_BRANCH], sourceDir)
  if (!checkoutR.ok) {
    status.status = 'checkout-failed'
    status.message = `git checkout ${DEFAULT_BRANCH} failed: ${checkoutR.stderr || checkoutR.stdout}`
    emit(status)
    return 3
  }

  const pullR = tryGit(['pull', '--ff-only', REMOTE_NAME, DEFAULT_BRANCH], sourceDir)
  if (!pullR.ok) {
    status.status = 'pull-failed'
    status.message = `git pull --ff-only failed: ${pullR.stderr || pullR.stdout}. Local edits or diverged branch may be the cause.`
    emit(status)
    return 3
  }

  const afterR = tryGit(['rev-parse', 'HEAD'], sourceDir)
  const after = afterR.ok ? afterR.stdout : null
  const moved = before && after && before !== after

  status.before_sha = before
  status.after_sha = after

  return finalizeMoveAndMirror(sourceDir, projectRoot, mirrorDir, status, policy, moved ? 'updated' : 'already-cloned')
}

function finalizeMoveAndMirror(sourceDir, projectRoot, mirrorDir, status, policy, terminalStatus) {
  // Phase A: dry-run to compute the action plan and conflicts.
  planAndApplyCommands(sourceDir, projectRoot, status, policy, true)
  planAndApplyWorkflows(sourceDir, projectRoot, status, policy, true)

  const totalConflicts = status.command_conflicts.length + status.workflow_conflicts.length
  if (totalConflicts > 0) {
    // Abort without mutating. The caller (Claude/SKILL.md) asks the user and re-runs with
    // a policy flag.
    status.status = 'conflicts'
    status.message = `Detected ${status.command_conflicts.length} command conflict(s) and ${status.workflow_conflicts.length} workflow conflict(s). Re-run with one of: --take-upstream (overwrite all), --keep-local (keep all local versions), or --keep-local=<csv> (keep specific ones).`
    emit(status)
    return 4
  }

  // Phase B: real apply (no conflicts left to resolve).
  planAndApplyCommands(sourceDir, projectRoot, status, policy, false)
  planAndApplyWorkflows(sourceDir, projectRoot, status, policy, false)
  cleanCloneDirs(sourceDir)
  refreshMirror(sourceDir, mirrorDir, status)

  status.status = terminalStatus
  const created = status.commands_created.length + status.workflows_created.length
  const over = status.commands_overwritten.length + status.workflows_overwritten.length
  const kept = status.commands_kept_local.length + status.workflows_kept_local.length
  const unch = status.commands_unchanged.length + status.workflows_unchanged.length
  status.message = `${terminalStatus === 'cloned' ? 'Cloned' : (terminalStatus === 'updated' ? 'Pulled' : 'No upstream change')}. Created ${created}, overwrote ${over}, kept local ${kept}, unchanged ${unch}. Mirror refreshed.`
  emit(status)
  return 0
}

const args = parseArgs(process.argv.slice(2))
const projectRoot = findProjectRoot(process.cwd())
if (!projectRoot) {
  emit({
    status: 'error',
    message: 'Could not locate the project root. Expected to find a parent directory containing both `_siesa-agents/` and `siesa-agents/`.',
    cwd: process.cwd(),
  })
  process.exit(1)
}

if (args['check']) {
  process.exit(runCheck(projectRoot))
} else if (args['mirror-only']) {
  process.exit(runClone(projectRoot, true, args))
} else {
  process.exit(runClone(projectRoot, false, args))
}
