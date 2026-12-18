"use strict";

const { execFileSync } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");

const BASE_DIR = path.resolve(__dirname, "..");
const ROOT = path.resolve(BASE_DIR, "..");
const SEO_BRANCH_RE = /^seo-[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
const FORBIDDEN_SEGMENTS = new Set([".git", "node_modules"]);
const GIT_TIMEOUT_MS = 30000;
const GIT_MAX_BUFFER = 2 * 1024 * 1024;

let cachedGitBin = undefined;
let gitWriteActive = false;

function findGitBin() {
  if (cachedGitBin !== undefined) return cachedGitBin;
  const candidates = [
    "git",
    "C:\\Program Files\\Git\\cmd\\git.exe",
    "C:\\Program Files (x86)\\Git\\cmd\\git.exe"
  ];
  for (const bin of candidates) {
    try {
      execFileSync(bin, ["--version"], { stdio: "ignore", timeout: 5000 });
      cachedGitBin = bin;
      return bin;
    } catch {}
  }
  cachedGitBin = null;
  return null;
}

function sanitizeGitText(text) {
  return String(text || "")
    .replace(/https?:\/\/[^@\s/]+@/gi, "https://[REDACTED]@")
    .replace(/x-access-token:[^\s@]+/gi, "x-access-token:[REDACTED]")
    .replace(/\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{10,}\b/g, "[REDACTED_TOKEN]")
    .replace(/\bgithub_pat_[A-Za-z0-9_]{10,}\b/g, "[REDACTED_TOKEN]")
    .replace(/\bAIza[0-9A-Za-z_-]{20,}\b/g, "[REDACTED_KEY]")
    .replace(/\bsk-[A-Za-z0-9]{16,}\b/g, "[REDACTED_KEY]")
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]");
}

function nonInteractiveEnv() {
  return {
    ...process.env,
    GIT_TERMINAL_PROMPT: "0",
    GCM_INTERACTIVE: "never",
    GIT_ASKPASS: "",
    SSH_ASKPASS: ""
  };
}

function runGitRaw(args, opts = {}) {
  const gitBin = findGitBin();
  if (!gitBin) throw new Error("Git CLI executable not found in PATH or Program Files.");
  const env = opts.indexFile
    ? { ...nonInteractiveEnv(), GIT_INDEX_FILE: opts.indexFile }
    : nonInteractiveEnv();
  try {
    return execFileSync(gitBin, args, {
      cwd: ROOT,
      encoding: "utf8",
      timeout: opts.timeoutMs || GIT_TIMEOUT_MS,
      maxBuffer: opts.maxBuffer || GIT_MAX_BUFFER,
      env,
      stdio: ["ignore", "pipe", "pipe"]
    });
  } catch (err) {
    if (err && (err.code === "ETIMEDOUT" || err.killed)) {
      throw new Error(`Git command timed out after ${Math.round((opts.timeoutMs || GIT_TIMEOUT_MS) / 1000)}s.`);
    }
    const rawDetail = err && err.stderr ? err.stderr.toString("utf8").trim() : (err && err.message ? err.message : "Git command failed");
    const firstLine = sanitizeGitText(rawDetail).split(/\r?\n/).find(Boolean) || "Git command failed";
    throw new Error(firstLine);
  }
}

function runGit(args, opts = {}) {
  return runGitRaw(args, opts).trim();
}

function validateSeoBranchName(branchName) {
  if (typeof branchName !== "string" || !SEO_BRANCH_RE.test(branchName)) {
    throw new Error('Branch name must match "seo-[a-z0-9](?:[a-z0-9-]*[a-z0-9])?" with no spaces, slashes, colons, or options.');
  }
  return branchName;
}

function assertNoIndexLock() {
  const lockPath = path.join(ROOT, ".git", "index.lock");
  if (fs.existsSync(lockPath)) {
    throw new Error("Git index is locked (.git/index.lock exists). Wait for the active Git process to finish.");
  }
}

function withWriteLock(fn) {
  if (gitWriteActive) {
    throw new Error("Another Git write operation is already in progress.");
  }
  gitWriteActive = true;
  try {
    assertNoIndexLock();
    return fn();
  } finally {
    gitWriteActive = false;
  }
}

function isInsideBase(baseDir, candidatePath) {
  const rel = path.relative(baseDir, candidatePath);
  return Boolean(rel) && !rel.startsWith("..") && !path.isAbsolute(rel);
}

function isRestrictedRepoPath(relPosix) {
  const segs = relPosix.split("/").filter(Boolean);
  if (segs.length === 0) return true;
  const lowerSegs = segs.map((s) => s.toLowerCase());
  if (lowerSegs.some((s) => FORBIDDEN_SEGMENTS.has(s))) return true;
  if (lowerSegs[0] === "seo-manager" && (lowerSegs[1] === "data" || lowerSegs[1] === "backups")) return true;
  const base = lowerSegs[lowerSegs.length - 1];
  if ((base === ".env" || base.startsWith(".env.")) && base !== ".env.example") return true;
  if (/credentials|token/i.test(base) && /\.(json|ya?ml|txt|env)$/i.test(base)) return true;
  if (/\.(pem|key|p12|pfx)$/i.test(base)) return true;
  return false;
}

function resolveSafeStagePath(filePath) {
  if (typeof filePath !== "string" || !filePath.trim() || filePath.includes("\0")) {
    throw new Error("Invalid file path for staging");
  }
  if (path.isAbsolute(filePath)) {
    throw new Error("Absolute paths are not allowed for staging: " + filePath);
  }
  if (filePath.split(/[\\/]+/).some((seg) => seg === "..")) {
    throw new Error("Path traversal segment '..' is forbidden: " + filePath);
  }

  const resolvedRoot = path.resolve(ROOT);
  const resolvedTarget = path.resolve(resolvedRoot, filePath);
  if (!isInsideBase(resolvedRoot, resolvedTarget)) {
    throw new Error("Path escapes repository root: " + filePath);
  }

  const realRoot = fs.realpathSync(resolvedRoot);
  let probe = resolvedTarget;
  while (!fs.existsSync(probe)) {
    const parent = path.dirname(probe);
    if (parent === probe) break;
    probe = parent;
  }
  if (fs.existsSync(probe)) {
    const realProbe = fs.realpathSync(probe);
    if (realProbe !== realRoot && !isInsideBase(realRoot, realProbe)) {
      throw new Error("Symlink target escapes repository root: " + filePath);
    }
  }

  const relPosix = path.relative(resolvedRoot, resolvedTarget).replace(/\\/g, "/");
  if (isRestrictedRepoPath(relPosix)) {
    throw new Error("Staging restricted or sensitive file is forbidden: " + relPosix);
  }
  return relPosix;
}

function hasHeadCommit() {
  try {
    runGit(["rev-parse", "--verify", "HEAD"]);
    return true;
  } catch {
    return false;
  }
}

function getCurrentBranchSafe() {
  if (!hasHeadCommit()) {
    try {
      const sym = runGit(["symbolic-ref", "--short", "HEAD"]);
      return { branch: sym || "UNBORN_HEAD", unborn: true, detached: false };
    } catch {
      return { branch: "UNBORN_HEAD", unborn: true, detached: true };
    }
  }
  const branch = runGit(["rev-parse", "--abbrev-ref", "HEAD"]);
  return { branch, unborn: false, detached: branch === "HEAD" };
}

function getGitStatus() {
  const gitAvailable = Boolean(findGitBin());
  if (!gitAvailable) {
    return {
      gitAvailable: false,
      branch: "local-workspace (git CLI not in PATH)",
      unborn: false,
      detached: false,
      clean: true,
      modifiedFiles: [],
      untrackedFiles: [],
      diffPreview: "Git CLI is not installed in PATH on this machine. Local file backups are active in seo-manager/backups/."
    };
  }

  const headInfo = getCurrentBranchSafe();
  const rawStatus = runGitRaw(["status", "--porcelain=v1", "-z"]);
  const tokens = rawStatus.split("\0");
  const modifiedFiles = [];
  const untrackedFiles = [];

  for (let i = 0; i < tokens.length; i++) {
    const entry = tokens[i];
    if (!entry) continue;
    const code = entry.slice(0, 2);
    const file = entry.slice(3);
    if (code.startsWith("R") || code.startsWith("C")) {
      i++; // Skip NUL-separated source path for renames/copies
    }
    if (code === "??") untrackedFiles.push(file);
    else modifiedFiles.push({ code: code.trim(), file });
  }

  const diffPreview = headInfo.unborn
    ? "(Unborn HEAD — no commits yet)"
    : (runGit(["diff", "--stat"]) || "(No unstaged diff)");

  return {
    gitAvailable: true,
    branch: headInfo.branch,
    unborn: headInfo.unborn,
    detached: headInfo.detached,
    clean: modifiedFiles.length === 0 && untrackedFiles.length === 0,
    modifiedFiles,
    untrackedFiles,
    diffPreview
  };
}

function runNpmCheck() {
  const npmCli = path.join(path.dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");
  let out;
  if (fs.existsSync(npmCli)) {
    out = execFileSync(process.execPath, [npmCli, "run", "check"], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: GIT_TIMEOUT_MS,
      maxBuffer: GIT_MAX_BUFFER
    });
  } else if (process.platform === "win32") {
    out = execFileSync("cmd.exe", ["/d", "/s", "/c", "npm run check"], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: GIT_TIMEOUT_MS,
      maxBuffer: GIT_MAX_BUFFER
    });
  } else {
    out = execFileSync("npm", ["run", "check"], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: GIT_TIMEOUT_MS,
      maxBuffer: GIT_MAX_BUFFER
    });
  }
  return { status: "PASS", output: out };
}

function createSeoBranch(branchName, opts = {}) {
  validateSeoBranchName(branchName);
  if (opts.confirmCreate !== true) {
    throw new Error("Explicit confirmCreate: true is required to create a branch.");
  }
  if (!findGitBin()) {
    return { status: "SKIPPED_NO_GIT_CLI", branch: branchName, message: "Git CLI not installed locally; branch creation skipped without touching main." };
  }
  return withWriteLock(() => {
    runGit(["checkout", "-b", branchName]);
    return { status: "BRANCH_CREATED", branch: branchName, pushed: false };
  });
}

function parseNulList(raw) {
  return String(raw || "").split("\0").filter(Boolean);
}

function getStagedPaths(tmpIndex, unborn) {
  return unborn
    ? parseNulList(runGitRaw(["--literal-pathspecs", "ls-files", "--cached", "-z"], { indexFile: tmpIndex }))
    : parseNulList(runGitRaw(["--literal-pathspecs", "diff", "--cached", "--name-only", "-z"], { indexFile: tmpIndex }));
}

function assertOnlyAllowedStaged(tmpIndex, unborn, allowedSet, hookName) {
  const stagedNow = getStagedPaths(tmpIndex, unborn);
  const unexpected = stagedNow.filter((f) => !allowedSet.has(f));
  if (unexpected.length > 0) {
    throw new Error(`Safety block: ${hookName} hook staged unexpected file(s): ${unexpected.join(", ")}`);
  }
  return stagedNow;
}

function findPartiallyStagedFiles(validatedFiles) {
  const raw = runGitRaw(["--literal-pathspecs", "status", "--porcelain=v1", "-z", "--", ...validatedFiles]);
  const tokens = raw.split("\0");
  const partial = [];
  for (let i = 0; i < tokens.length; i++) {
    const entry = tokens[i];
    if (!entry) continue;
    const x = entry[0];
    const y = entry[1];
    const file = entry.slice(3);
    if (x === "R" || x === "C") {
      i++;
    }
    if (x !== " " && x !== "?" && y !== " " && y !== "?") {
      partial.push(file);
    }
  }
  return partial;
}

function prepareCommit(message, opts = {}) {
  if (opts.confirmCommit !== true) {
    throw new Error("Explicit confirmCommit: true is required before creating any commit.");
  }
  if (!message || !String(message).trim()) {
    throw new Error("Commit message is required.");
  }
  if (!Array.isArray(opts.files) || opts.files.length === 0) {
    throw new Error("Explicit files array is required before staging and committing.");
  }

  const validatedFiles = opts.files.map(resolveSafeStagePath);
  const allowedSet = new Set(validatedFiles);
  if (allowedSet.size !== validatedFiles.length) {
    throw new Error("Duplicate file paths are not allowed.");
  }

  const st = getGitStatus();
  if (!st.gitAvailable) {
    throw new Error("Git CLI not installed locally; cannot create local git commit.");
  }
  if (st.detached) {
    throw new Error("Safety block: Refusing to commit in detached HEAD state. Create or switch to a seo-* branch first.");
  }
  validateSeoBranchName(st.branch);

  if (st.clean) {
    return { status: "NO_CHANGES", branch: st.branch, commitSha: null, pushed: false };
  }

  const partiallyStaged = findPartiallyStagedFiles(validatedFiles);
  if (partiallyStaged.length > 0) {
    throw new Error(
      `Safety block: Selected file(s) have partially staged changes (${partiallyStaged.join(", ")}). ` +
      `Committing them via SEO Manager would overwrite their staged/unstaged split in the Git index. ` +
      `Please commit or unstage those hunks manually first.`
    );
  }

  return withWriteLock(() => {
    const id = `${process.pid}-${crypto.randomBytes(6).toString("hex")}`;
    const tmpIndex = path.join(os.tmpdir(), `japikit-git-idx-${id}`);
    const tmpMsgFile = path.join(os.tmpdir(), `japikit-git-msg-${id}.txt`);
    try {
      const parentSha = st.unborn ? null : runGit(["rev-parse", "HEAD"]);
      if (!st.unborn) {
        runGit(["read-tree", "HEAD"], { indexFile: tmpIndex });
      }
      runGit(["--literal-pathspecs", "add", "--", ...validatedFiles], { indexFile: tmpIndex });
      const staged = getStagedPaths(tmpIndex, st.unborn);

      if (staged.length === 0) {
        return { status: "NO_CHANGES", branch: st.branch, commitSha: null, pushed: false };
      }

      // 1. Run pre-commit once against tmpIndex and verify no unexpected files were staged
      runGit(["hook", "run", "--ignore-missing", "pre-commit"], { indexFile: tmpIndex });
      assertOnlyAllowedStaged(tmpIndex, st.unborn, allowedSet, "pre-commit");

      // 2. Run prepare-commit-msg once against tmpMsgFile + tmpIndex and verify no unexpected files were staged
      fs.writeFileSync(tmpMsgFile, String(message).trim() + "\n", "utf8");
      runGit(["hook", "run", "--ignore-missing", "prepare-commit-msg", "--", tmpMsgFile, "message"], { indexFile: tmpIndex });
      assertOnlyAllowedStaged(tmpIndex, st.unborn, allowedSet, "prepare-commit-msg");

      // 3. Run commit-msg once AFTER prepare-commit-msg so any message edits are validated
      runGit(["hook", "run", "--ignore-missing", "commit-msg", "--", tmpMsgFile], { indexFile: tmpIndex });
      assertOnlyAllowedStaged(tmpIndex, st.unborn, allowedSet, "commit-msg");

      const finalMsg = fs.readFileSync(tmpMsgFile, "utf8").trim();
      if (!finalMsg) {
        throw new Error("Commit message is empty after commit hooks.");
      }

      // 4. Create commit object directly from verified tmpIndex tree & tmpMsgFile (no hooks re-executed)
      const treeSha = runGit(["write-tree"], { indexFile: tmpIndex });
      const commitTreeArgs = st.unborn
        ? ["commit-tree", treeSha, "-F", tmpMsgFile]
        : ["commit-tree", treeSha, "-p", parentSha, "-F", tmpMsgFile];
      const sha = runGit(commitTreeArgs, { indexFile: tmpIndex });

      const summary = finalMsg.split(/\r?\n/)[0].slice(0, 72);
      if (st.unborn) {
        runGit(["update-ref", "-m", `commit (initial): ${summary}`, `refs/heads/${st.branch}`, sha]);
      } else {
        runGit(["update-ref", "-m", `commit: ${summary}`, "HEAD", sha, parentSha]);
      }

      const warnings = [];
      try {
        runGit(["hook", "run", "--ignore-missing", "post-commit"], { indexFile: tmpIndex });
      } catch (postErr) {
        warnings.push(`Commit ${sha.slice(0, 8)} succeeded, but post-commit hook failed: ${postErr.message}`);
      }

      // Post-commit verification using NUL-delimited diff-tree output
      const committedFiles = parseNulList(
        runGitRaw(["--literal-pathspecs", "diff-tree", "--no-commit-id", "--name-only", "-r", "--root", "-z", sha])
      );
      const unexpectedCommitted = committedFiles.filter((f) => !allowedSet.has(f));
      const syncTargets = Array.from(new Set(validatedFiles.filter((f) => committedFiles.includes(f) || allowedSet.has(f))));

      if (unexpectedCommitted.length > 0) {
        warnings.push(`CRITICAL: Unexpected file(s) detected in commit ${sha.slice(0, 8)}: ${unexpectedCommitted.join(", ")}. Real index was NOT synced with those files.`);
      }

      if (syncTargets.length > 0) {
        try {
          // Sync only validated committed paths in the real index so pre-existing staged user files remain untouched
          runGit(["--literal-pathspecs", "add", "--", ...syncTargets]);
        } catch (syncErr) {
          warnings.push(`Commit ${sha.slice(0, 8)} succeeded, but syncing the real Git index failed: ${syncErr.message}`);
        }
      }

      const result = {
        status: "COMMITTED_LOCALLY",
        branch: st.branch,
        commitSha: sha,
        stagedFiles: committedFiles.length ? committedFiles : staged,
        pushed: false
      };
      if (warnings.length > 0) result.warning = warnings.join(" ");
      return result;
    } finally {
      for (const p of [tmpIndex, `${tmpIndex}.lock`, tmpMsgFile]) {
        try {
          if (fs.existsSync(p)) fs.unlinkSync(p);
        } catch {}
      }
    }
  });
}

function pushSeoBranch(branchName, opts = {}) {
  if (opts.confirmPush !== true) {
    throw new Error("Explicit confirmPush: true is required before pushing any branch.");
  }
  validateSeoBranchName(branchName);
  if (!findGitBin()) {
    throw new Error("Git CLI not installed locally.");
  }
  const st = getGitStatus();
  if (st.detached || st.unborn) {
    throw new Error("Safety block: Cannot push from detached or unborn HEAD.");
  }
  validateSeoBranchName(st.branch);
  if (st.branch !== branchName) {
    throw new Error(`Safety block: Requested push branch "${branchName}" does not match current checked-out branch "${st.branch}".`);
  }

  const explicitRefspec = `refs/heads/${branchName}:refs/heads/${branchName}`;
  return withWriteLock(() => {
    runGit(["push", "-u", "origin", "--", explicitRefspec], { timeoutMs: opts.timeoutMs });
    return { status: "PUSHED_BRANCH", branch: branchName };
  });
}

module.exports = {
  getGitStatus,
  runNpmCheck,
  createSeoBranch,
  prepareCommit,
  pushSeoBranch,
  validateSeoBranchName,
  resolveSafeStagePath,
  sanitizeGitText
};
