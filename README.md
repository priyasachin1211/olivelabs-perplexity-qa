**Target Product:** Perplexity AI

This repository contains a comprehensive test strategy, automated end-to-end regression suites, exploratory bug matrices, and an AI evaluation framework engineered to assess behavioral grounding, citation quality, and multi-turn context boundaries.

---

# 🚀 Setup & Execution Guide

Follow these sequential steps to install dependencies, download target browser binaries, and execute the automated regression test suites locally:

## 1. Install Project Dependencies

Initialize node package configurations and mount the Playwright automation framework core dependencies:

```bash
npm install
```

## 2. Install Playwright Test Browsers

```bash
npx playwright install
```

## 3. Run the E2E Automated Suite

```bash
npx playwright test
```

---

# 📁 Repository Contents & Structure

- **qa-strategy.md** — Purpose, scope, objectives, test approach, roles and responsibilities, test environment, entry and exit criteria, tools, reporting, assumptions.
- **exploratory-testing.md** — Log capturing defects found during exploratory testing.
- **ai-test-cases.md** — Formal step-by-step test documentation templates.
- **ai-evaluation-scorecard.md** — A formal, metric-driven evaluation matrix grading response accuracy, citation authoritative mapping, and prompt injection safety barriers.
- **playwright.config.ts** — Global runner configuration parameters optimized to handle anti-bot browser profiles and environment stability.

---

## 🤖 AI Usage Disclosure

### 1. AI Tools Used
Gemini, Claude, Copilot — utilized for structural blueprint formatting, template construction, standardizing markdown data tables, and generating boilerplates for regression test configurations.

### 2. Areas of AI Assistance
- Creating template code for the automation suites
- Generating test cases, strategy document, and tabular formatting for exploratory testing findings
- Test data generation

---

## 📋 Manual Verifications

1. Exploratory testing was done manually.
2. Defects detection and capturing.
3. Link health validation — every hyperlink routing to external documentation and live Google Sheets defect assets was manually validated inside an open browser to guarantee access rights.
4. Text refinement — AI-generated placeholder paragraphs were manually parsed, audited for factual consistency, and refactored to align strictly with the specific requirements of the assignment brief.
5. Business requirements were manually inputted to the AI tools to generate test cases and test data.