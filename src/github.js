// src/github.js
import { Octokit } from "@octokit/rest";
import { createAppAuth } from "@octokit/auth-app";
import { reviewCode } from "./reviewer.js";
import fs from "fs";

// ─── Create Authenticated Octokit Client ──────────────────────────────────
const getOctokit = async (installationId) => {
  let privateKey;

  if (process.env.GITHUB_PRIVATE_KEY) {
    // Railway — read from environment variable
    // Railway sometimes escapes newlines, so we fix them
    privateKey = process.env.GITHUB_PRIVATE_KEY.replace(/\\n/g, "\n");
  } else {
    // Local — read from file
    privateKey = fs.readFileSync(process.env.GITHUB_PRIVATE_KEY_PATH, "utf8");
  }

  const auth = createAppAuth({
    appId: process.env.GITHUB_APP_ID,
    privateKey,
    installationId,
  });

  const { token } = await auth({ type: "installation" });
  return new Octokit({ auth: token });
};
// ─── Main Handler ─────────────────────────────────────────────────────────
export const handlePullRequest = async (payload) => {
  const { pull_request, repository, installation } = payload;

  const owner = repository.owner.login;
  const repo = repository.name;
  const prNumber = pull_request.number;
  const prTitle = pull_request.title;
  const installationId = installation.id;

  console.log(`📂 Fetching changed files for PR #${prNumber}...`);

  try {
    const octokit = await getOctokit(installationId);

    // ── Step 1: Get changed files ─────────────────────────────────────────
    const { data: files } = await octokit.pulls.listFiles({
      owner,
      repo,
      pull_number: prNumber,
    });

    console.log(`📄 Found ${files.length} changed file(s)`);

    // ── Step 2: Filter to code files only ────────────────────────────────
    const codeExtensions = [
      ".js",
      ".jsx",
      ".ts",
      ".tsx",
      ".py",
      ".java",
      ".go",
      ".rb",
      ".php",
      ".cs",
      ".cpp",
      ".c",
      ".h",
    ];

    const codeFiles = files.filter(
      (file) =>
        codeExtensions.some((ext) => file.filename.endsWith(ext)) &&
        file.status !== "removed",
    );

    if (codeFiles.length === 0) {
      console.log("⏭️  No reviewable code files found, skipping...");
      await postComment(
        octokit,
        owner,
        repo,
        prNumber,
        "🤖 **AI Code Reviewer**: No code files to review in this PR.",
      );
      return;
    }

    // ── Step 3: Build diff summary ────────────────────────────────────────
    const codeChanges = codeFiles
      .map((file) =>
        `
### File: ${file.filename}
Status: ${file.status} (+${file.additions} additions, -${file.deletions} deletions)

\`\`\`diff
${file.patch || "Binary file or patch unavailable"}
\`\`\`
    `.trim(),
      )
      .join("\n\n---\n\n");

    console.log(
      `🧠 Sending ${codeFiles.length} file(s) to Claude for review...`,
    );

    // ── Step 4: Get Claude's review ───────────────────────────────────────
    const review = await reviewCode(codeChanges, prTitle, codeFiles.length);

    // ── Step 5: Post review as PR comment ─────────────────────────────────
    await postComment(octokit, owner, repo, prNumber, review);

    console.log(`✅ Review posted on PR #${prNumber}`);
  } catch (error) {
    console.error("❌ Error handling PR:", error.message);
  }
};

// ─── Post Comment ─────────────────────────────────────────────────────────
const postComment = async (octokit, owner, repo, prNumber, body) => {
  await octokit.issues.createComment({
    owner,
    repo,
    issue_number: prNumber,
    body,
  });
};
