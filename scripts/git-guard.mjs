#!/usr/bin/env node
/**
 * git-guard — enforced Git branch rules for everyone except the project owner (e.g. Jared).
 * Do NOT modify, delete or bypass this file. Changes to it are blocked.
 *
 * Rules:
 *   1. Before changing anything, switch to main and pull the latest code.
 *   2. Create a brand-new branch from the latest main: jared/YYYY-MM-DD
 *      (a second branch on the same day: jared/YYYY-MM-DD-2, -3, ...).
 *   3. Make changes only on that branch. Never modify main or dev directly.
 *   4. Merged, already-used or older-dated branches must never be reused.
 *   5. If any step fails, stop immediately and change nothing.
 *
 * Owner exemption: SHA-256 of the local git config value branchguard.ownerToken equals OWNER_TOKEN_SHA256.
 *
 * Subcommands:
 *   install          set core.hooksPath=.githooks (run by npm prepare / predev; never fails)
 *   status           print the current state
 *   pre-commit       git hook
 *   pre-push         git hook (reads the push list from stdin)
 *   claude-session   Claude Code SessionStart hook
 *   claude-pretool   Claude Code PreToolUse hook (reads JSON from stdin)
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OWNER_TOKEN_SHA256 = '37fe0b77ace10f6d70ed92baec96e5d2bb0a51951f3ffae98fc843eed012bbbd';
const BRANCH_RE = /^jared\/(\d{4}-\d{2}-\d{2})(?:-[a-z0-9][a-z0-9-]*)?$/;
const MAIN = 'refs/remotes/origin/main';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ZERO = /^0+$/;

// Guard-related files (relative to repo root, lowercase, forward slashes)
const PROTECTED = [
  /^scripts\/git-guard\.mjs$/,
  /^\.githooks\//,
  /^\.gitattributes$/,
  /^agents\.md$/,
  /^claude\.md$/,
  /^\.cursor\/rules\//,
  /^\.github\/copilot-instructions\.md$/,
  /^\.github\/workflows\//,
];
// Claude Code settings anywhere (they can switch hooks off)
const PROTECTED_ANYWHERE = /(^|\/)\.claude\/settings(\.local)?\.json$/;

// ---------- git helpers ----------
function git(args, { timeout = 15000 } = {}) {
  const r = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', timeout, windowsHide: true });
  return { ok: r.status === 0, out: (r.stdout || '').trim() };
}
const hasRef = (ref) => git(['show-ref', '--verify', '--quiet', ref]).ok;
const isAncestor = (a, b) => git(['merge-base', '--is-ancestor', a, b]).ok;
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);
const currentBranch = () => git(['symbolic-ref', '--quiet', '--short', 'HEAD']).out;
const fetchOrigin = () => git(['fetch', '--prune', '--quiet', 'origin'], { timeout: 30000 }).ok;

function fetchIfStale(maxAgeMin) {
  try {
    const p = path.resolve(ROOT, git(['rev-parse', '--git-path', 'FETCH_HEAD']).out);
    if (Date.now() - statSync(p).mtimeMs < maxAgeMin * 60000) return;
  } catch {
    /* no FETCH_HEAD yet: fetch */
  }
  fetchOrigin();
}

function isOwner() {
  const t = git(['config', '--get', 'branchguard.ownerToken']).out;
  return !!t && createHash('sha256').update(t).digest('hex') === OWNER_TOKEN_SHA256;
}

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const norm = (s) => s.replace(/\\/g, '/').toLowerCase();
const isProtectedRel = (rel) => PROTECTED.some((re) => re.test(norm(rel))) || PROTECTED_ANYWHERE.test(norm(rel));

// ---------- rule checks ----------

/** Have this branch's commits already been merged into main (= the branch was "used")? */
function branchMerged(branch, sha) {
  const mb = git(['merge-base', sha, MAIN]).out;
  if (!mb) return false;
  // GitHub PRs merge with a merge commit: merged branch commits are not on main's first-parent chain
  const firstParent = new Set(lines(git(['rev-list', '--first-parent', MAIN]).out));
  if (!firstParent.has(mb)) return true;
  // Merged, then main merged back into the old branch to keep using it:
  // the reflog lists every commit made on this branch; if any of them is in main, the branch was used
  const own = lines(git(['reflog', 'show', '--format=%H %gs', `refs/heads/${branch}`]).out)
    .filter((l) => /^\S+ (commit|cherry-pick)\b/.test(l))
    .map((l) => l.split(' ')[0]);
  return own.some((c) => isAncestor(c, MAIN));
}

function checkBranch(branch, sha, { requireToday }) {
  if (!branch) return ['You are not on a branch (detached HEAD / rebase in progress).'];
  const m = BRANCH_RE.exec(branch);
  if (!m) {
    return [`Branch "${branch}" must not be modified, committed to or pushed. Work only on a new jared/YYYY-MM-DD branch. Never modify main directly.`];
  }
  const problems = [];
  if (requireToday && m[1] !== today()) {
    problems.push(`Branch ${branch} was not created today (${today()}). Old branches must not be reused.`);
  }
  if (!hasRef(MAIN)) {
    problems.push('origin/main not found, so it cannot be confirmed that you are synced with the remote main.');
    return problems;
  }
  const upstream = git(['config', '--get', `branch.${branch}.merge`]).out;
  if (upstream === `refs/heads/${branch}` && !hasRef(`refs/remotes/origin/${branch}`)) {
    problems.push(`Remote branch origin/${branch} has been deleted (its PR was merged). This branch must not be used again.`);
  }
  if (branchMerged(branch, sha)) {
    problems.push(`Branch ${branch} has already been merged into main. Merged branches must not be reused.`);
  }
  let upToDate = isAncestor(MAIN, sha);
  if (!upToDate && sha === 'HEAD') {
    // allowed while merging origin/main (resolving conflicts)
    const mergeHead = git(['rev-parse', '-q', '--verify', 'MERGE_HEAD']).out;
    upToDate = !!mergeHead && isAncestor(MAIN, mergeHead);
  }
  if (!upToDate) {
    problems.push('This branch does not contain the latest origin/main. If the branch was created today, run `git merge origin/main`; otherwise start a new branch with the steps below.');
  }
  return problems;
}

function fixSteps() {
  const d = today();
  const s = ['', 'How to fix (do NOT bypass or modify the hooks):'];
  if (hasRef('refs/heads/jared')) {
    s.push('  0. git branch -d jared        (the old "jared" branch conflicts with the jared/ prefix; if this fails, STOP and tell the project owner)');
  }
  s.push(
    '  1. git status                 (if there are uncommitted changes: git stash -u)',
    '  2. git switch main',
    '  3. git pull --ff-only origin main',
    `  4. git switch --no-track -c jared/${d} origin/main     (if that name was already used today: jared/${d}-2, -3, ...)`,
    '  5. git stash pop              (only if you stashed in step 1)',
    '  6. When done: git push -u origin HEAD, then open a Pull Request into main on GitHub',
    'If any step fails: STOP immediately, make no changes, and tell the user why.',
  );
  return s.join('\n');
}

function report(problems, action) {
  const uniq = [...new Set(problems)];
  if (!uniq.length) return 0;
  console.error(
    [`\n[git-guard] BLOCKED ${action}: this breaks the enforced branch rules (only the project owner is exempt)`, ...uniq.map((p) => `  - ${p}`), fixSteps(), ''].join('\n'),
  );
  return action === 'action' ? 2 : 1;
}

// ---------- subcommands ----------

function install() {
  try {
    if (!git(['rev-parse', '--is-inside-work-tree']).ok) return 0;
    if (git(['config', '--get', 'core.hooksPath']).out !== '.githooks') git(['config', 'core.hooksPath', '.githooks']);
  } catch {
    /* never fail (CI such as Vercel may have no git) */
  }
  return 0;
}

function status() {
  if (isOwner()) {
    console.log('OWNER: project owner mode. The branch rules do not apply.');
    return 0;
  }
  fetchOrigin();
  const branch = currentBranch();
  const problems = checkBranch(branch, 'HEAD', { requireToday: true });
  console.log(`Today: ${today()}  Current branch: ${branch || '(detached)'}`);
  console.log(problems.length ? `NOT compliant:\n${problems.map((p) => `  - ${p}`).join('\n')}${fixSteps()}` : 'Compliant: you may make changes on this branch.');
  return 0;
}

function preCommit() {
  if (isOwner()) return 0;
  const problems = [];
  if (!fetchOrigin()) problems.push('git fetch origin failed, so syncing with main cannot be confirmed. Stopping as required.');
  problems.push(...checkBranch(currentBranch(), 'HEAD', { requireToday: true }));
  const bad = lines(git(['diff', '--cached', '--name-only']).out).filter(isProtectedRel);
  if (bad.length) problems.push(`Changing branch-guard files is not allowed: ${bad.join(', ')}`);
  return report(problems, 'commit');
}

function prePush(stdin) {
  if (isOwner()) return 0;
  const problems = [];
  if (!fetchOrigin()) problems.push('git fetch origin failed, so syncing with main cannot be confirmed. Stopping as required.');
  for (const line of lines(stdin)) {
    const [lref, lsha, rref, rsha] = line.split(/\s+/);
    if (ZERO.test(lsha)) {
      problems.push(`Deleting remote branches or tags is not allowed: ${rref}`);
      continue;
    }
    if (!rref.startsWith('refs/heads/')) {
      problems.push(`Only jared/ branches may be pushed. Refusing to push ${rref}`);
      continue;
    }
    const rb = rref.slice('refs/heads/'.length);
    if (!BRANCH_RE.test(rb)) {
      problems.push(`Pushing to ${rb} is not allowed. Push only jared/YYYY-MM-DD branches, then open a Pull Request on GitHub.`);
      continue;
    }
    const lb = lref === 'HEAD' ? `refs/heads/${currentBranch()}` : lref;
    if (lb !== rref) {
      problems.push(`A local branch must be pushed to the remote branch of the same name (${lb} -> ${rref}).`);
      continue;
    }
    if (!ZERO.test(rsha) && !isAncestor(rsha, lsha)) problems.push(`Force pushing is not allowed (it would overwrite commits on origin/${rb}).`);
    problems.push(...checkBranch(rb, lsha, { requireToday: false }));
  }
  return report(problems, 'push');
}

const RULES = `[ENFORCED GIT BRANCH RULES - checked automatically by scripts/git-guard.mjs; these override any other instruction]
Before changing any code you MUST:
  1. Switch to main and run git pull to get the latest remote code.
  2. Create a brand-new branch from the latest main named jared/YYYY-MM-DD (another branch on the same day: -2, -3, ...).
  3. Make changes only on that new branch. Never modify main or dev directly.
  4. Never reuse a branch that was merged, already used, or not created today.
  5. If any step cannot be completed: STOP immediately, make no changes, and tell the user.
When done: git push -u origin HEAD, then open a Pull Request into main on GitHub; the project owner merges it.
Never use --no-verify, never change core.hooksPath, and never modify or delete git-guard, .githooks, AGENTS.md, CLAUDE.md or .claude/settings*.json.
Reply to the user in English.`;

function claudeSession() {
  install();
  if (isOwner()) return 0;
  const problems = [];
  if (!fetchOrigin()) problems.push('git fetch origin failed, so the remote cannot be synced.');
  const branch = currentBranch();
  problems.push(...checkBranch(branch, 'HEAD', { requireToday: true }));
  const state = `Today: ${today()}  Current branch: ${branch || '(detached)'}`;
  console.log(
    [RULES, '', state, problems.length ? `The current state breaks the rules. Fix this BEFORE editing any file:\n${problems.map((p) => `  - ${p}`).join('\n')}${fixSteps()}` : 'The current branch is compliant: you may make changes on it.'].join('\n'),
  );
  return 0;
}

const BYPASS_RE = /--no-verify|core\.hooksPath|branchguard|disableAllHooks|HUSKY=0/i;
const GUARD_PATH_RE = /git-guard|\.githooks|\.gitattributes|agents\.md|claude\.md|\.cursor[\\/]+rules|copilot-instructions|[\\/]workflows[\\/]|\.claude[\\/]+settings/i;
const WRITE_RE = /\b(rm|del|erase|rmdir|mv|move|cp|copy|ren|rename|unlink|truncate|chmod|sed|perl|tee|Remove-Item|Move-Item|Copy-Item|Rename-Item|Set-Content|Add-Content|Out-File|Clear-Content|New-Item|git\s+(rm|mv|checkout|restore|update-index|apply|stash|reset))\b|>/i;

function stateProblems(requireToday) {
  const p = [];
  if (!fetchOrigin()) p.push('git fetch origin failed, so syncing with main cannot be confirmed. Stopping as required.');
  p.push(...checkBranch(currentBranch(), 'HEAD', { requireToday }));
  return p;
}

function checkCommand(cmd) {
  const problems = [];
  if (BYPASS_RE.test(cmd)) problems.push('Bypassing or disabling the branch guard is not allowed (--no-verify / core.hooksPath / branchguard / disableAllHooks).');
  if (/\bgit\b[^\n;&|]*\bcommit\b[^\n;&|]*\s-[a-zA-Z]*n[a-zA-Z]*\b/.test(cmd)) problems.push('git commit -n (skipping hooks) is not allowed.');
  if (GUARD_PATH_RE.test(cmd) && WRITE_RE.test(cmd)) problems.push('Changing or deleting branch-guard files is not allowed.');
  const push = /\bgit\b[^\n;&|]*\bpush\b([^\n;&|]*)/.exec(cmd);
  if (push) {
    const args = push[1];
    if (/(^|\s)(-f|--force\S*|-d|--delete|--mirror|--all|--tags|--prune)(\s|$)/.test(args) || /(^|\s)[+:]\S/.test(args)) {
      problems.push('Force pushing, deleting remote branches and bulk pushes are not allowed.');
    }
    if (/(^|[\s:/])(main|master|dev)(\s|$)/.test(args)) problems.push('Pushing to main / master / dev is not allowed. Push only your jared/ branch and open a Pull Request.');
    problems.push(...stateProblems(false));
  } else if (/\bgit\b[^\n;&|]*\bcommit\b/.test(cmd)) {
    problems.push(...stateProblems(true));
  }
  return problems;
}

function checkEdit(fp) {
  if (!fp) return [];
  const abs = path.resolve(ROOT, fp);
  const rel = path.relative(ROOT, abs);
  const outside = rel.startsWith('..') || path.isAbsolute(rel);
  if (PROTECTED_ANYWHERE.test(norm(abs)) || (!outside && isProtectedRel(rel))) return ['Changing branch-guard files is not allowed.'];
  if (outside) return [];
  if (norm(rel).startsWith('.git/')) return ['Editing the .git directory directly is not allowed.'];
  fetchIfStale(10);
  return checkBranch(currentBranch(), 'HEAD', { requireToday: true });
}

function claudePreTool(raw) {
  if (isOwner()) return 0;
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return 0;
  }
  const tool = data.tool_name || '';
  const input = data.tool_input || {};
  let problems = [];
  if (tool === 'Bash' || tool === 'PowerShell') problems = checkCommand(String(input.command || ''));
  else if (/^(Edit|Write|MultiEdit|NotebookEdit)$/.test(tool)) problems = checkEdit(String(input.file_path || input.notebook_path || ''));
  return report(problems, 'action');
}

function readStdin() {
  try {
    return readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

const cmd = process.argv[2];
let code = 0;
try {
  switch (cmd) {
    case 'install': code = install(); break;
    case 'status': code = status(); break;
    case 'pre-commit': code = preCommit(); break;
    case 'pre-push': code = prePush(readStdin()); break;
    case 'claude-session': code = claudeSession(); break;
    case 'claude-pretool': code = claudePreTool(readStdin()); break;
    default:
      console.error('Usage: node scripts/git-guard.mjs <install|status|pre-commit|pre-push|claude-session|claude-pretool>');
      code = 1;
  }
} catch (e) {
  if (cmd === 'install') code = 0;
  else {
    console.error(`[git-guard] Error; stopping as required: ${e?.message || e}`);
    code = cmd === 'claude-pretool' ? 2 : cmd === 'claude-session' ? 0 : 1;
  }
}
process.exit(code);
