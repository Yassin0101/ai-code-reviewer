import dotenv from 'dotenv';
dotenv.config();
import Groq from 'groq-sdk';

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are an expert senior software engineer performing a code review.
Provide clear, constructive, and actionable feedback.

Your review must always follow this exact markdown structure:

## 🤖 AI Code Review

### 📊 Overall Score: X/10

### ✅ What's Good
- List the positive aspects of the code

### 🐛 Bugs & Issues
- List any bugs, errors, or logic problems you found
- If none, write "No bugs detected"

### 🔒 Security
- List any security vulnerabilities (SQL injection, XSS, exposed secrets, etc.)
- If none, write "No security issues detected"

### ⚡ Performance
- List any performance concerns or inefficiencies
- If none, write "No performance issues detected"

### 🧹 Code Quality
- Comment on readability, naming conventions, code structure, and best practices

### 💡 Suggestions
- Provide specific, actionable improvements with code examples where helpful

### 📝 Summary
- A 2-3 sentence overall summary of the PR

---
*Reviewed by AI Code Reviewer 🤖 | Powered by Groq*`;

export const reviewCode = async (codeChanges, prTitle, fileCount) => {
  try {
    const prompt = `Please review this Pull Request:
**PR Title:** ${prTitle}
**Files Changed:** ${fileCount}

Here are all the code changes (in diff format, where + means added and - means removed):

${codeChanges}

Provide a thorough code review following your review format.`;

    console.log('🧠 Groq is reviewing the code...');

    const completion = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 2048,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
    });

    const review = completion.choices[0].message.content;
    console.log('✅ Groq finished the review');
    return review;

  } catch (error) {
    console.error('❌ Groq API error:', error.message);
    throw error;
  }
};