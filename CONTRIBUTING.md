# Contributing

Thank you for helping. Bug reports, new tools and small fixes are all welcome.

1. Fork the repository and create a branch, such as `feat/quote-lines`.
2. Make one change per pull request. For a new tool, follow [Add a tool](docs/adding-a-tool.md).
3. Check it:

   ```bash
   npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e
   ```

   If Playwright has no browser yet, run `npx playwright install chromium` once.

4. Write commit messages like `feat(text): add quote lines` or `fix(pdf): keep page order`.

New tools should be free to run, need no account and be useful to people outside your own project. Tools that get around a paywall or copy protection will not be accepted.

To report a security problem, follow [SECURITY.md](SECURITY.md) instead of opening an issue.
