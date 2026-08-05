#!/usr/bin/env node

'use strict';

const { execSync } = require('child_process');
const path = require('path');

const BRANCH_NAME = 'solutioning';

function run(command, cwd) {
  return execSync(command, { cwd, stdio: 'pipe' }).toString().trim();
}

// Extrae el detalle real de un error de execSync. Con stdio:'pipe', git escribe el
// motivo (identidad faltante, "nothing to commit", etc.) en stdout/stderr, NO en
// error.message — que solo dice "Command failed: <cmd>". Sin esto el usuario ve un
// fallo sin causa. Preferimos stderr y caemos a stdout.
function gitErr(error) {
  const err = (error.stderr ? error.stderr.toString() : '').trim();
  const out = (error.stdout ? error.stdout.toString() : '').trim();
  return [err, out].filter(Boolean).join('\n') || error.message;
}

// En una máquina recién configurada (git init sin ~/.gitconfig) `git commit` falla
// con "unable to auto-detect email address". Si no hay identidad, seteamos una local
// de respaldo para que el flujo no se caiga, y avisamos para que el usuario ponga la suya.
function ensureGitIdentity(projectRoot) {
  const has = (key) => {
    try { return run(`git config ${key}`, projectRoot).length > 0; }
    catch { return false; }
  };
  if (has('user.email') && has('user.name')) return;
  console.warn('⚠️  Git no tiene identidad configurada; usando una de respaldo local.');
  console.warn('   Configura la tuya: git config user.name "Tu Nombre" && git config user.email tu@correo');
  try {
    if (!has('user.name')) run('git config user.name "Siesa Agents"', projectRoot);
    if (!has('user.email')) run('git config user.email "agents@siesa.com"', projectRoot);
  } catch (e) {
    console.warn('   No se pudo setear identidad de respaldo:', gitErr(e));
  }
}

function createSolutioningBranch(projectRoot) {
  console.log(`\n🛠️ Phase 3 - Creando rama "${BRANCH_NAME}"...`);

  // Verificar que existe un repositorio git
  try {
    run('git rev-parse --git-dir', projectRoot);
  } catch {
    console.error('❌ No se encontró un repositorio git en:', projectRoot);
    process.exit(1);
  }

  // Verificar si la rama ya existe (local)
  let branchExists = false;
  try {
    const localBranches = run('git branch --list ' + BRANCH_NAME, projectRoot);
    branchExists = localBranches.trim().length > 0;
  } catch {
    branchExists = false;
  }

  if (branchExists) {
    console.log(`✓ La rama "${BRANCH_NAME}" ya existe.`);
    return;
  }

  // Crear la rama
  try {
    run(`git checkout -b ${BRANCH_NAME}`, projectRoot);
    console.log(`✅ Rama "${BRANCH_NAME}" creada correctamente.`);
  } catch (error) {
    console.error(`❌ Error al crear la rama "${BRANCH_NAME}":`, error.message);
    process.exit(1);
  }
}

// Resolver el directorio raíz del proyecto (sube desde este script hasta encontrar .git)
function findProjectRoot() {
  let dir = path.resolve(__dirname);
  for (let i = 0; i < 10; i++) {
    try {
      execSync('git rev-parse --git-dir', { cwd: dir, stdio: 'pipe' });
      return dir;
    } catch {
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  return process.cwd();
}

function commitAll(comentario, projectRoot) {
  if (!comentario || comentario.trim().length === 0) {
    console.error('❌ El comentario del commit no puede estar vacío.');
    process.exit(1);
  }

  // Verificar que existe un repositorio git
  try {
    run('git rev-parse --git-dir', projectRoot);
  } catch {
    console.error('❌ No se encontró un repositorio git en:', projectRoot);
    process.exit(1);
  }

  console.log('\n📦 Agregando todos los archivos al stage...');
  try {
    run('git add -A', projectRoot);
    console.log('✓ git add ejecutado correctamente.');
  } catch (error) {
    console.error('❌ Error al ejecutar git add:\n' + gitErr(error));
    process.exit(1);
  }

  ensureGitIdentity(projectRoot);

  console.log(`\n💾 Creando commit: "${comentario}"...`);
  try {
    run(`git commit -m "${comentario.replace(/"/g, '\\"')}"`, projectRoot);
    console.log('✅ Commit creado correctamente.');
  } catch (error) {
    const detail = gitErr(error);
    // "nothing to commit, working tree clean" no es un error del flujo: no había
    // cambios que commitear, así que continuamos sin abortar.
    if (/working tree clean|nada para (confirmar|hacer commit)/i.test(detail)) {
      console.log('ℹ️  No había cambios nuevos para commitear; continuando.');
      return;
    }
    console.error('❌ Error al crear el commit:\n' + detail);
    process.exit(1);
  }
}

if (require.main === module) {
  const projectRoot = findProjectRoot();
  const args = process.argv.slice(2);
  const commitIdx = args.indexOf('--commit');
  if (commitIdx !== -1) {
    const message = args[commitIdx + 1];
    commitAll(message, projectRoot);
  } else {
    createSolutioningBranch(projectRoot);
  }
}

module.exports = { createSolutioningBranch, commitAll };
