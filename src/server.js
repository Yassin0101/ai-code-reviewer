// src/server.js
import express from "express";
import crypto from "crypto";
import dotenv from "dotenv";
import { handlePullRequest } from "./github.js";

dotenv.config();

const app = express();

// ─── Webhook Signature Verifier ───────────────────────────────────────────
// GitHub signs every request it sends us with a secret key
// This function checks the signature to make sure the request is really from GitHub
// and not from a random attacker
const VerifyGitHubSignature = (req, res, buf) => {
  const signature = req.headers["x-hub-signature-256"];
  if (!signature) throw new Error("No signature found");

  const hmac = crypto.createHmac("sha256", process.env.GITHUB_WEBHOOK_SECRET);
  hmac.update(buf);
  const digest = `sha256=${hmac.digest("hex")}`;

  if (signature !== digest) throw new Error("Invalid signature");
};
app.use(express.json({ verify: VerifyGitHubSignature }));

// ─── Webhook Endpoint ─────────────────────────────────────────────────────
// This is the URL GitHub will call when something happens on your repo
app.post("/webhook", async (req, res) => {
  const event = req.headers["x-github-event"];
  const payload = req.body;

  console.log(`📩 Received GitHub event: ${event}`);

  // We only care about pull request events
  if (event === "pull_request") {
    const action = payload.action;

    // Only review when a PR is opened or new commits are pushed to it
    if (action === "opened" || action === "synchronize") {
      console.log(` New PR detected: "${payload.pull_request.title}"`);

      // Respond to GitHub immediately — it expects a fast response
      // The actual review happens in the background
      res.status(200).send('Review in progress...');

      // Start the review process
      await handlePullRequest(payload);
      return;
    }
  }

  // For any other event, just acknowledge it
  res.status(200).send('Event received');
});

// ─── Health Check ─────────────────────────────────────────────────────────
app.get('/' ,(req, res)=>{
    res.send('AI Code Review is running! ')
})
// ─── Error Handler ────────────────────────────────────────────────────────
// Catches signature verification errors and returns 400 instead of crashing
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(400).send(`Error: ${err.message}`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});