# IT 3203 Project — Milestone #2: Dynamic Frontend

## Project topic
Cybersecurity & Web Security, building on the six pages from Milestone #1.

## Contents
- `index.html`, `fundamentals.html`, `web-security.html`, `concepts.html`, `resources.html`, and `about.html` — original pages, updated for Milestone #2
- `quiz.html` — the ten-question interactive quiz page
- `quiz.js` — answer key, form handling, ten-minute timer, scoring, detailed feedback, and reset logic
- `styles.css` — shared responsive styles including quiz form and result styles
- `assets/security-diagram.svg` — original security diagram

## How to test locally
1. Open `index.html` in a browser.
2. Select **Quiz** in the navigation.
3. Complete different question types and click **Submit quiz**.
4. Verify pass/fail, the score out of ten, feedback for each question, and time spent.
5. Select **Retake / reset quiz**; verify that responses and results are cleared and the timer restarts.
6. Check the quiz on a narrow browser window and use Tab to navigate controls.

## Scoring and timer
- Each of 10 questions is worth **1 point**; multiple-select questions require every correct option and no incorrect options.
- Passing is **7/10 (70%)**. This threshold is a design choice because the assignment does not specify one.
- Empty responses count as incorrect.
- Timer starts on page load, runs for ten minutes, and automatically submits when time expires. Time is measured using `performance.now()`.
- The quiz is entirely client-side and does not send answers to a server.

## Publish to the SAME GitHub repository as Milestone #1
1. In the existing GitHub project repository, choose **Add file > Upload files**.
2. Upload all project files at the **repository root** (not just the ZIP). Preserve the `assets` folder and allow updated files to replace their older versions.
3. Commit changes to the branch used by your GitHub Pages site (usually `main`).
4. Verify **Settings > Pages** is configured to deploy the branch and root folder.
5. Open `https://HafizLemboye.github.io/IT3203-Project/` only if that is the URL shown by GitHub Pages for this repository, and verify all pages and quiz controls.

## Important for submission
- Submit the *actual* working GitHub Pages URL (not the GitHub link to a ZIP), the milestone report with **your own screenshots of the published site**, and a ZIP of these source files.
- Review the code, test it, and adapt/document it in your own words; the course instructions require that students understand and clean code rather than submit generated code unreviewed.
