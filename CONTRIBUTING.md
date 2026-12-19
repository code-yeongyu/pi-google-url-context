# Contributing to pi-google-url-context

Keep changes small, targeted, and tested.

Before opening a PR, use Node.js 22.19+ (22.x) or 24.x and Bun 1.5.0:

```bash
npm ci
npm run check
npm test
npm pack --dry-run --ignore-scripts
```

Keep `package-lock.json` (npm) and `bun.lock` (Bun) in sync when changing dependencies. CI tests both install paths. The pack check verifies the source distribution; it does not publish it.

`npm run check` uses Bun's built-in lint and fmt commands. `npm run test:lint` checks the rule diagnostics, intentional exceptions and import formatting without adding invalid files to the source tree.

The four explicit lint errors from the previous configuration map as follows:

| Previous rule | Bun rule in `.oxlintrc.json` |
| --- | --- |
| `noNonNullAssertion` | `typescript/no-non-null-assertion` |
| `useConst` | `prefer-const` |
| `useImportType` | `typescript/consistent-type-imports` |
| `noExplicitAny` | `typescript/no-explicit-any` |

Quoted property access, bare Node built-in imports, control characters in regexes and empty interfaces remain allowed. Bun's `correctness` category is not the same as the old `recommended` preset; the extra rules cover cases such as loose equality, missing callback returns and focused tests.

If behavior changes, update `README.md`, `CHANGELOG.md`, and tests.

Tests follow `#given X #when Y #then Z` naming with `// given / // when / // then` body comments.

Do not use `any`, `@ts-ignore`, or `@ts-expect-error`. Validate and narrow unknown data at boundaries.
