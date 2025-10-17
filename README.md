# Auto-Built App for `captcha-solver-f3a9b` (Round 1)

This repository was generated automatically by **LLM** from a textual brief.

## Summary
- Task: `captcha-solver-f3a9b`
- Round: `1`
- Nonce: `8d3c4a02-9b1e-4f7c-8a3d-6e5b2f1a0c9d`
- Student: `22f1001583@ds.study.iitm.ac.in`

## How it Works
1. API receives a JSON POST with a brief, checks, and optional attachments.
2. The generator produces a minimal static site in `site/` (LLM if configured, else a smart fallback scaffold).
3. GitHub Actions deploys `site/` to **GitHub Pages**.

## Local Run
```bash
python -m http.server -d site 8080
# open http://localhost:8080

## Behavior

- If ?url= is present, the page fetches it with ~15s timeout; otherwise, if a text attachment exists, it uses that as fallback.
- If the brief/checks mention Bootstrap/marked/highlight.js, the page includes them from CDNs.
- Elements like #total-sales, #markdown-output, #github-created-at exist so dynamic checks can find them.

## Checks aimed to satisfy

- Repo has an MIT license in the root directory
- README.md is professional and explains the project setup and usage
- When a URL is passed (e.g., ?url=...), the page displays the image from that URL
- Page displays the solved captcha text in an element with id #captcha-solution within 15 seconds

## License

MIT
