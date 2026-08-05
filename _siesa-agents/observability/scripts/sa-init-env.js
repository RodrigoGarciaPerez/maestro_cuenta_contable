#!/usr/bin/env node
// sa-init-env.js — Ensure `~/.claude/observability/.env` exists with placeholders for the two
// OTLP variables the Siesa observability stack needs:
//   - SA_OTLP_ENDPOINT
//   - SA_OTLP_HEADERS
//
// This script is idempotent. If the file already contains both variables, it exits without
// touching anything. If the file is missing, it creates it with clearly-fake placeholder
// values that the user is expected to edit before workflows emit real telemetry. If the file
// exists but is missing one of the two variables, the missing one is appended — existing
// values for unrelated keys are preserved exactly.
//
// Note: this script does NOT change how sa-emit.js loads configuration. sa-emit.js continues
// to load only the project-local .env (`process.cwd()/.env`). This script keeps
// `~/.claude/observability/.env` as a discoverable per-machine template so engineers know
// which variables they need without having to read sa-emit.js.
//
// Modes:
//   <no args>    Default = --ensure. Creates the file (and parent dir) when needed.
//   --check      Read-only check. Reports the current state without writing anything.
//
// Exit codes:
//   0  Success (ensure created/updated/no-op, or check ran cleanly)
//   1  Write or filesystem error

'use strict'

const fs = require('fs')
const os = require('os')
const path = require('path')

const TARGET_VARS = ['SA_OTLP_ENDPOINT', 'SA_OTLP_HEADERS']

const PLACEHOLDERS = {
  SA_OTLP_ENDPOINT: 'https://your-otel-collector.example.com',
  SA_OTLP_HEADERS:  'Authorization=Bearer YOUR_TOKEN_HERE',
}

function parseArgs(argv) {
  const out = {}
  for (const a of argv) {
    if (a.startsWith('--')) out[a.slice(2)] = true
  }
  return out
}

function emit(obj) {
  process.stdout.write(JSON.stringify(obj, null, 2) + '\n')
}

function resolveTarget() {
  // sa-emit.js uses os.homedir() + '.claude' + 'observability' for its state dir; we mirror
  // that path so engineers see a single, predictable location across both tools.
  const dir = path.join(os.homedir(), '.claude', 'observability')
  const file = path.join(dir, '.env')
  return { dir, file }
}

// Parse an existing .env file into an ordered list of entries plus a key index. We track
// order so we can rewrite the file deterministically without scrambling the user's edits.
function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return { exists: false, lines: [], keys: new Set() }
  }
  const raw = fs.readFileSync(filePath, 'utf8')
  const lines = raw.split(/\r?\n/)
  const keys = new Set()
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    keys.add(trimmed.slice(0, eq).trim())
  }
  return { exists: true, lines, keys, raw }
}

function findMissingVars(keys) {
  return TARGET_VARS.filter(v => !keys.has(v))
}

function buildFreshFile() {
  return [
    '# Siesa observability — OTLP exporter configuration.',
    '# This file is a per-machine template. Replace the placeholder values with the real',
    '# endpoint and headers you received from the observability team. sa-emit.js itself',
    '# reads only the project-local .env; this file documents which variables are required',
    '# and gives you one canonical place to keep your personal copy of them.',
    '',
    `SA_OTLP_ENDPOINT=${PLACEHOLDERS.SA_OTLP_ENDPOINT}`,
    `SA_OTLP_HEADERS=${PLACEHOLDERS.SA_OTLP_HEADERS}`,
    '',
  ].join('\n')
}

function appendMissing(existingRaw, missing) {
  // Append missing vars at the bottom under a clear delimiter so the user can spot the new
  // additions and replace the placeholders.
  const needsLeadingNewline = existingRaw.length > 0 && !existingRaw.endsWith('\n')
  const parts = [existingRaw]
  if (needsLeadingNewline) parts.push('\n')
  parts.push('\n# --- added by sa-init-env.js (placeholders, edit before use) ---\n')
  for (const v of missing) {
    parts.push(`${v}=${PLACEHOLDERS[v]}\n`)
  }
  return parts.join('')
}

function runCheck() {
  const { dir, file } = resolveTarget()
  const env = readEnvFile(file)
  if (!env.exists) {
    emit({
      status: 'missing',
      message: `~/.claude/observability/.env does not exist. Run without --check to create it with placeholders.`,
      env_path: file,
      env_dir: dir,
      target_vars: TARGET_VARS,
      present_vars: [],
      missing_vars: TARGET_VARS.slice(),
    })
    return
  }
  const missing = findMissingVars(env.keys)
  if (missing.length === 0) {
    emit({
      status: 'already-configured',
      message: `~/.claude/observability/.env already declares both SA_OTLP_ENDPOINT and SA_OTLP_HEADERS.`,
      env_path: file,
      env_dir: dir,
      target_vars: TARGET_VARS,
      present_vars: TARGET_VARS.slice(),
      missing_vars: [],
    })
    return
  }
  emit({
    status: 'partial',
    message: `~/.claude/observability/.env exists but is missing: ${missing.join(', ')}. Run without --check to append placeholders for the missing variables.`,
    env_path: file,
    env_dir: dir,
    target_vars: TARGET_VARS,
    present_vars: TARGET_VARS.filter(v => env.keys.has(v)),
    missing_vars: missing,
  })
}

function runEnsure() {
  const { dir, file } = resolveTarget()

  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true })
    } catch (err) {
      emit({ status: 'error', message: `Failed to create ${dir}: ${err.message}`, env_path: file })
      process.exit(1)
    }
  }

  const env = readEnvFile(file)

  if (!env.exists) {
    try {
      fs.writeFileSync(file, buildFreshFile(), { encoding: 'utf8' })
    } catch (err) {
      emit({ status: 'error', message: `Failed to write ${file}: ${err.message}`, env_path: file })
      process.exit(1)
    }
    emit({
      status: 'created',
      message: `Wrote ${file} with placeholder values. Edit the file and replace the placeholders with the real OTLP endpoint and headers before running workflows that emit telemetry.`,
      env_path: file,
      env_dir: dir,
      target_vars: TARGET_VARS,
      wrote_vars: TARGET_VARS.slice(),
      placeholders: PLACEHOLDERS,
    })
    return
  }

  const missing = findMissingVars(env.keys)
  if (missing.length === 0) {
    emit({
      status: 'already-configured',
      message: `~/.claude/observability/.env already declares both SA_OTLP_ENDPOINT and SA_OTLP_HEADERS. Nothing to do.`,
      env_path: file,
      env_dir: dir,
      target_vars: TARGET_VARS,
      present_vars: TARGET_VARS.slice(),
    })
    return
  }

  // File exists but is missing one or more target vars. Append the missing ones with
  // placeholders; never modify existing entries — the user may have already filled in
  // real values for the keys that are present.
  try {
    fs.writeFileSync(file, appendMissing(env.raw, missing), { encoding: 'utf8' })
  } catch (err) {
    emit({ status: 'error', message: `Failed to update ${file}: ${err.message}`, env_path: file })
    process.exit(1)
  }
  emit({
    status: 'updated',
    message: `Appended placeholders for missing variables to ${file}: ${missing.join(', ')}. Replace the placeholders with real values before running workflows that emit telemetry.`,
    env_path: file,
    env_dir: dir,
    target_vars: TARGET_VARS,
    appended_vars: missing,
    placeholders: PLACEHOLDERS,
  })
}

const args = parseArgs(process.argv.slice(2))
if (args['check']) {
  runCheck()
} else {
  runEnsure()
}
