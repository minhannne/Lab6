## Ex4

These instructions apply to files under `Ex4/`. If a subdirectory
contains its own `AGENTS.md`, follow its instructions for that directory.

### Setup and checks

Run these commands from `Ex4/`.

- `npm ci` installs dependencies from the lockfile.
- `npm run typecheck` checks TypeScript types.
- `npm run lint` runs ESLint.
- `npm run test` runs the Vitest unit suite.
- `npm run build` compiles TypeScript into `dist/`.

### Code style and boundaries

- Keep TypeScript strict mode enabled and follow the ESLint rules.
- Use descriptive names and keep test files under `tests/`.
- Keep Ex4 changes within `Ex4/`, except for its instructions and CI workflow.
- Use fake credentials in test fixtures. Never commit real credentials.
- Send MCP server logs to stderr and reserve stdout for protocol messages.

### Pull request rules

- Describe the change and list the checks you ran.
- For a bug fix, add a regression test that fails before the fix and passes after it.
- Before merging, require type checking, linting, Vitest, and Playwright E2E to pass in CI.