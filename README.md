# 🤖 AI Code Reviewer

A GitHub App that automatically reviews Pull Requests using AI. The moment a PR is opened, it analyzes the code changes and posts a detailed review as a comment — detecting bugs, security vulnerabilities, performance issues, and code quality problems.

![Demo](https://img.shields.io/badge/Status-Live-brightgreen) ![Node.js](https://img.shields.io/badge/Node.js-20.x-green) ![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ Features

- 🔍 **Automatic PR Reviews** — triggers instantly when a PR is opened or updated
- 🐛 **Bug Detection** — catches logic errors, off-by-one errors, and unhandled edge cases
- 🔒 **Security Analysis** — detects SQL injection, hardcoded secrets, XSS vulnerabilities, and more
- ⚡ **Performance Insights** — identifies inefficient code patterns and suggests optimizations
- 🧹 **Code Quality Feedback** — reviews naming conventions, structure, and best practices
- 📊 **Score out of 10** — gives every PR an overall quality score
- 💡 **Actionable Suggestions** — provides specific code examples for every improvement

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Web Framework | Express.js |
| GitHub Integration | Octokit + GitHub Apps |
| Webhook Security | HMAC SHA-256 Signature Verification |
| AI Model | Groq (LLaMA 3.3 70B) |
| Authentication | GitHub App Private Key (.pem) |
| Deployment | Railway |

---

## 📸 Demo

When a Pull Request is opened, the bot automatically posts a review like this:

```
## 🤖 AI Code Review

### 📊 Overall Score: 2/10

### 🐛 Bugs & Issues
- SQL injection vulnerability in the login function
- Off-by-one error in calculateTotal loop (i <= items.length should be i < items.length)

### 🔒 Security
- Hardcoded API key and password detected — use environment variables instead
- Passwords compared in plaintext — use bcrypt for secure comparison

### 💡 Suggestions
- Use parameterized queries to prevent SQL injection
- Handle errors and edge cases in all database calls

### 📝 Summary
This PR contains critical security vulnerabilities that must be addressed before merging...
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A GitHub account
- A [Groq API key](https://console.groq.com) (free)

### Installation

**1. Clone the repository:**
```bash
git clone https://github.com/Yassin0101/ai-code-reviewer.git
cd ai-code-reviewer
```

**2. Install dependencies:**
```bash
npm install
```

**3. Create a GitHub App:**
- Go to [github.com/settings/apps/new](https://github.com/settings/apps/new)
- Set the webhook URL to your server URL + `/webhook`
- Set permissions: `Pull requests: Read & Write`, `Contents: Read only`
- Subscribe to events: `Pull request`
- Generate a private key and download the `.pem` file

**4. Configure environment variables:**
```bash
cp .env.example .env
```

Fill in your `.env`:
```env
GITHUB_WEBHOOK_SECRET=your_webhook_secret
GITHUB_APP_ID=your_app_id
GITHUB_PRIVATE_KEY_PATH=./your-private-key.pem
GROQ_API_KEY=your_groq_api_key
```

**5. Install the GitHub App on your repo:**
- Go to your GitHub App settings → Install App
- Select the repositories you want to review

**6. Start the server:**
```bash
npm run dev
```

---

## 📁 Project Structure

```
ai-code-reviewer/
├── src/
│   ├── server.js       # Express server & webhook receiver
│   ├── github.js       # GitHub API integration & PR file fetching
│   └── reviewer.js     # AI review logic using Groq
├── .env.example        # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

---

## 🔒 How Webhook Security Works

Every request from GitHub is signed with a secret key using HMAC SHA-256. The server verifies this signature before processing any event — ensuring only GitHub can trigger reviews.

```
GitHub → signs request with secret → sends to /webhook
Server → verifies signature → processes if valid → rejects if invalid
```

---

## 🌊 How It Works

```
1. Developer opens a Pull Request
         ↓
2. GitHub sends a webhook POST to /webhook
         ↓
3. Server verifies the request signature
         ↓
4. Fetches changed files via GitHub API
         ↓
5. Filters to code files only (.js, .py, .java, etc.)
         ↓
6. Sends code diffs to Groq AI for review
         ↓
7. Posts the review as a comment on the PR
```

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

## 📄 License

MIT © [Yassin Hany](https://github.com/Yassin0101)

---

## 👤 Author

**Yassin Hany**
- GitHub: [@Yassin0101](https://github.com/Yassin0101)
- LinkedIn: [linkedin.com/in/yassin-hany](https://linkedin.com/in/yassin-hany)
