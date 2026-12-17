"use strict";

const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const BASE_DIR = path.resolve(__dirname, "..");
const ROOT = path.resolve(BASE_DIR, "..");

function findGitBin() {
  const candidates = [
    "git",
    "C:\\Program Files\\Git\\cmd\\git.exe",
    "C:\\Program Files (x86)\\Git\\cmd\\git.exe"
  ];
  for (const bin of candidates) {
    try {
      execFileSync(bin, ["--version"], { stdio: "ignore" });
      return bin;
    } catch {}
  }
  return null;
}

function runGit(args) {
  const gitBin = findGitBin();
  if (!gitBin) throw new Error("Git CLI executable not found in PATH or Program Files.");
  return execFileSync(gitBin, args, { cwd: ROOT, encoding: "utf8" }).trim();
}

function getGitStatus() {
  const gitAvailable = Boolean(findGitBin());
  if (!gitAvailable) {
    return {
      gitAvailable: false,
      branch: "local-workspace (git CLI not in PATH)",
      clean: true,
      modifiedFiles: [],
      untrackedFiles: [],
      diffPreview: "Git CLI is not installed in PATH on this machine. Local file backups are active in seo-manager/backups/."
    };
  }

  const branch = runGit(["rev-parse", "--abbrev-ref", "HEAD"]);
  const rawStatus = runGit(["status", "--porcelain"]);
  const modifiedFiles = [];
  const untrackedFiles = [];
  for (const line of rawStatus.split(/\r?\n/).filter(Boolean)) {
    const code = line.slice(0, 2);
    const file = line.slice(3).trim();
    if (code === "??") untrackedFiles.push(file);
    else modifiedFiles.push({ code: code.trim(), file });
  }
  const diffPreview = runGit(["diff", "--stat"]);

  return {
    gitAvailable: true,
    branch,
    clean: modifiedFiles.length === 0 && untrackedFiles.length === 0,
    modifiedFiles,
    untrackedFiles,
    diffPreview: diffPreview || "(No unstaged diff)"
  };
}

function runNpmCheck() {
  const npmBin = process.platform === "win32" ? "npm.cmd" : "npm";
  const out = execFileSync(npmBin, ["run", "check"], { cwd: ROOT, encoding: "utf8", shell: process.platform === "win32" });
  return { status: "PASS", output: out };
}

function createSeoBranch(branchName, opts = {}) {
  if (!/^seo-[a-z0-9-]+$/i.test(branchName || "")) {
    throw new Error('Branch name must start with "seo-" and contain only letters, digits, and hyphens.');
  }
  if (opts.confirmCreate !== true) {
    throw new Error("Explicit confirmCreate: true is required to create a branch.");
  }
  if (!findGitBin()) {
    return { status: "SKIPPED_NO_GIT_CLI", branch: branchName, message: "Git CLI not installed locally; branch creation skipped without touching main." };
  }
  runGit(["checkout", "-b", branchName]);
  return { status: "BRANCH_CREATED", branch: branchName, pushed: false };
}

function prepareCommit(message, opts = {}) {
  if (opts.confirmCommit !== true) {
    throw new Error("Explicit confirmCommit: true is required before creating any commit.");
  }
  if (!message || !String(message).trim()) throw new Error("Commit message is required.");
  const st = getGitStatus();
  if (!st.gitAvailable) {
    throw new Error("Git CLI not installed locally; cannot create local git commit.");
  }
  if (st.branch === "main" || st.branch === "master") {
    throw new Error("Safety block: Refusing to commit directly on main/master. Create a seo-* branch first.");
  }
  runGit(["add", "-A"]);
  runGit(["commit", "-m", String(message).trim()]);
  const sha = runGit(["rev-parse", "HEAD"]);
  return { status: "COMMITTED_LOCALLY", branch: st.branch, commitSha: sha, pushed: false };
}

function pushSeoBranch(branchName, opts = {}) {
  if (opts.confirmPush !== true) {
    throw new Error("Explicit confirmPush: true is required before pushing any branch.");
  }
  if (!branchName || branchName === "main" || branchName === "master") {
    throw new Error("Safety block: Refusing to push directly to main/master.");
  }
  if (!findGitBin()) {
    throw new Error("Git CLI not installed locally.");
  }
  runGit(["push", "-u", "origin", branchName]);
  return { status: "PUSHED_BRANCH", branch: branchName };
}

module.exports = {
  getGitStatus,
  runNpmCheck,
  createSeoBranch,
  prepareCommit,
  pushSeoBranch
};
