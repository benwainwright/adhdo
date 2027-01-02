# Instructions for AI Agents

## Key rules

- Work in your own Git worktree. Never share a checkout with another agent.
- Send all work straight to `main`. Commit and push each increment without asking.
- Edit files with your editing tools, not the shell.
- Let the hooks and CI run the checks. Never bypass a hook.
- Do not change the lint or TypeScript configuration without the user's approval.
- Leave other agents' changes alone.
- Do not report work as deployed until you have verified it.

The sections below give the details and exceptions.

## Project

This is a TypeScript application with a React client, a Hono API and a shared contract.
Use npm workspaces and Node.js 22 or later. Follow [BOOTSTRAP.md](BOOTSTRAP.md) when asked to launch a new project.
Never point a generated repository at the template's infrastructure. Until bootstrap is complete,
CI checks the app but skips production upload and promotion.

Run `npm ci` to install the dependencies and Git hooks. The Claude and Codex hooks protect the lint and
TypeScript configuration, check edits, keep the test watcher alive and report its failures.

## Delivery Workflow

### Worktrees

Each agent works in its own worktree, never in the main checkout or
another agent's worktree. Create one from the main checkout before
changing anything:

```sh
git fetch origin
git worktree add --detach .worktrees/<name> origin/main
cd .worktrees/<name> && npm ci
```

- Keep `HEAD` detached. The Git hooks refuse commits made on a branch
  other than `main`.
- You can start your session in the main checkout or the worktree. The
  edit hooks check each file from the checkout that holds it, keep that
  checkout's test watcher running and report its failures.
- Move between checkouts with `cd`. Do not use a client feature that
  locks the session to a worktree, such as Claude Code's
  `EnterWorktree`, as it then refuses the `git pull` in the main
  checkout that follows a push.
- Remove the worktree with `git worktree remove .worktrees/<name>` once
  its work is pushed. Do not force it if Git refuses.

### Development

- Use test-driven development: write a failing test, implement
  the change, then make the test pass. You do not need to run the
  tests yourself. A new test's failure is reported to you after a
  tool call a few seconds later. Then implement until the reports stop.
- Use unit tests for individual behaviours and journey tests
  for user-facing functionality.
- Do not run lint, typechecks or unit tests manually, before a commit
  or after integrating other work, except to investigate a specific
  failure. The tooling catches problems for you:
  - Every edit you save is formatted with Oxfmt and checked with
    Oxlint, and the projects it can break are typechecked. Problems
    come back to you straight away.
  - The unit tests your changes affect run by themselves in the
    background while you work. A session starts by running every
    test that has no saved result. When a test fails, you are told
    after a later tool call, and again if you try to finish. Silence
    straight after an edit can mean that the tests are still running.
    To see every result so far, read
    `node_modules/.cache/watch-tests.log`.
  - The commit hook typechecks, runs Oxlint and Oxfmt on the staged
    files and runs the affected tests, skipping those that passed if
    nothing they run has changed since. A test that failed in the last
    15 minutes, with nothing it can reach changed since, fails the
    commit at once with what it printed.
  - CI runs everything, including ESLint and the journey tests, which
    no hook runs.
- Run a journey test yourself when you add or change it, but only that
  one. Leave the rest to CI.
- Edit files with your editing tools (such as Edit, Write or
  `apply_patch`), not shell commands such as `sed`, `cat >` or
  scripts. The edit hooks only run for the editing tools.
- Keep changes focused. Avoid unrelated refactoring.

### Incremental Delivery

- Break features into small, independently testable and
  deployable increments.
- An increment does not need to complete the entire feature,
  but must leave the application functional.
- Hide incomplete functionality when exposing it would
  negatively affect the user experience.
- Continue developing subsequent increments while earlier
  increments are being validated by CI.

### Committing and Pushing

- Do not use feature branches. The Git hooks refuse commits made on
  one and pushes to one.
- When an increment is ready, commit it immediately. The pre-commit
  hook validates it. Fix any failures and retry.
- NEVER bypass a Git hook or disable its checks, including when
  integrating changes.
- Once the commit succeeds, push it to mainline without seeking approval:
  `git fetch origin && git rebase origin/main && git push origin HEAD:main`.
- Never force-push or discard another agent's changes.
- Do not stage or commit unrelated changes.
- After pushing, run `git pull --ff-only` in the main checkout. If it
  refuses, leave that checkout as it is.

#### Protected configuration

Do not change `.oxlintrc.json`, `eslint.config.js`, `eslint.components.js`, `eslint.native.js` or
`tsconfig.base.json` unless the user has approved that change. The edit hooks block these files
even after approval, so:

1. Explain the change and ask the user to approve it.
2. Once they have, write it as a patch outside the repository and check it with `git apply --check`.
3. Ask the user to apply the patch, or to let you apply it from the shell. Approval of the change
   alone does not cover going around the edit hook.
4. Commit it with `APPROVED_CONFIG="<paths>" git commit`, naming only the approved files.

### Continuous Integration

- After pushing, monitor the CI run containing your commit.
- Do not delay pushing because another agent's deployment
  is in progress.
- If your CI run is superseded, monitor the replacement run
  containing your changes.
- Investigate and resolve CI failures caused by your changes.
- If another agent's commit caused the failure, tell the user before
  fixing it, as that agent may already be on it.
- Verify the deployment: the **Deploy to Vercel** job in your CI run must
  have succeeded. If it was skipped, nothing was deployed. That is
  expected until bootstrap is complete, so report the work as pushed.

## Engineering Guidelines

### Architecture

- Extract abstractions from meaningful duplication, not speculatively.
- Prefer composition over inheritance.
- Follow existing architectural boundaries and conventions.
- Use `index.ts` only as a package's public entry point
  (`packages/core/src/index.ts` and `packages/api/src/index.ts`).
  Name every other file after what it contains.
- Put contracts in `@starter/core`. Validate external data at the boundary and expose the Hono app type from `@starter/api`.
- Keep the browser free of server dependencies and secrets. Use the same Drizzle migrations in local PGlite and hosted PostgreSQL.
- When features change, keep `scripts/validate-change/src/feature-areas.ts` and its tests aligned with the project vocabulary.

### Conditional GET requests

- Use `withData` for every route that reads the database. It declares the ETag policy from the tables' revisions, so do not add `declareEtag` or `declareResponseEtag` as well: a route with two generators fails. Any `write` or `readWrite` access disables caching.
- **Declare every table that can change the result, and no others.** Trace the response through queries, joins, filters, sorting and derived values. Nothing detects a joined table that is missing from `read`.
- Use `addToEtag` for inputs other than tables, such as a request header. Include the current day or month only when that boundary can change the result, and never the current timestamp. Tags are already scoped by URL including query string, build and owner.
- For routes that do not read through repositories, use `declareEtag` with a cheap revision lookup, `declareResponseEtag` to hash the successful response, or `declareNoEtag` for live external reads and operations that must always run. A GET without a policy fails before its handler runs.
- Install `requireEtag` once per independently dispatched Hono router, after the authentication and authorisation middleware. Authentication added to a single route runs too late, as the 304 has already been sent.
- Before adding private data, pass `requireEtag` a function that returns the authenticated user's ID from the context. Without it, one user can be shown another's cached response.
- Create tables in the `public` schema through migrations. Database triggers then record a revision for every write, and `Repository` throws for a table that has none.
- Keep browser GETs on the shared client. Let the HTTP cache send `If-None-Match` and reuse the saved body on 304. Test unchanged reads, relevant changes, unrelated changes and error responses. Update the declaration and tests whenever the route's inputs change.

### TypeScript

- Write small, single-purpose functions. Prefer pure functions and
  immutable data.
- Do not add code comments. Choose names and signatures that tell the
  caller what a function does without reading its implementation.
- Start the name of every function and method with a verb, such as
  `findProject` or `createApp`, not `project` or `headersFor`. The
  exceptions are React components, `use` hooks, yes-or-no questions
  (`isBusy`, `hasText`), event handlers (`onVisible`), conversions
  (`toWords`) and wrappers (`withData`). ESLint enforces this in CI for
  TypeScript outside tests, from the verbs in `FUNCTION_VERBS` in
  `eslint.config.js`. Prefer a verb from that list. Adding one is a
  protected configuration change.
- Split a function whose name becomes unwieldy.
- Preserve type safety. Do not weaken types merely to satisfy
  the compiler.
- Do not use type assertions (`value as Type`, `<Type>value` or
  `value!`). Oxlint refuses them everywhere but in tests; `as const`
  is fine. Let the compiler narrow the type instead:
  - check the properties that tell the types apart, with a
    discriminant such as `node.kind === 'text'`, `'code' in error`,
    `typeof` or `instanceof`;
  - write a custom type guard (`(value): value is Type`) when the
    same check is needed in several places, and make it check
    everything that it claims;
  - parse data from outside the app, such as JSON or a request,
    with a Zod schema;
  - otherwise correct the type where the value comes from.
- Import from the same directory or below with a relative path, and
  from anywhere else in the package from its root, such as
  `#src/database/schema.ts` or `#test/support/api-routes.ts`. Never use
  `../` in an import.

### React

- Every component with state, effects or data fetching must have a
  corresponding custom hook that encapsulates that behaviour. Do not
  add a hook to a component that only renders its props.
- Every custom hook must have its own test suite.
- Components should primarily contain declarative markup,
  consuming behaviour exposed by their associated hook.
- Shared components live in `packages/web/src/components`, split by
  what they know:
  - `core` holds reusable, application-independent controls. It can import other core controls, general library utilities and allowlisted shared helpers.
  - `domain` is grouped by subject and shared by multiple features. It never imports features.
  - `features` is grouped by feature. A feature never imports another feature. Move shared pieces into their domain.
- ESLint discovers feature folders automatically and prevents direct use of Ant Design controls that have a shared wrapper. Extend the wrapper first.

- When a component has other files associated with it, such as
  a hook, styles or subcomponents, co-locate them all
  in a dedicated directory.
- A component with no associated files does not get
  its own directory.
- Prefer scoped styles. Put a component's styles in a CSS module
  in its directory, such as `Layout/Layout.module.css`.
- Use the global stylesheets in `packages/web/src/styles.css` only for
  styles shared by unrelated components or for overriding
  third-party markup.
- Decompose large components into focused subcomponents.
- Let React Compiler handle memoisation. Keep effect dependencies stable where repeating an effect would cause harm.

### Testing

- Maintain 100% unit test coverage across lines, branches,
  functions and statements.
- React Compiler is off while coverage is measured, as the
  branches it adds would count as untested. It is on in every
  other unit test run and in journey tests.
- Keep each package's unit tests in its `test` folder, laid out like
  `src`, and shared helpers in `test/support`.
- Test observable behaviour rather than implementation details.
- Do not weaken assertions, exclude code from coverage or
  modify quality thresholds merely to make checks pass.
- Maintain complete E2E coverage of supported user journeys.
- End-to-end tests always exercise behaviour from the web
  application: act through its pages and check what they show.
  Use the API for data setup and external events only. Test the API's own behaviour in unit tests.
- Add or update journey tests when changing user-facing behaviour. Keep third-party services out of automated tests.

### Data integrity

- Enforce authorisation at the API boundary before adding private data.
- Use transactions for related writes and idempotency where a retry could duplicate an operation.
- Never log credentials, commit environment files or run tests against production.

### UX and Performance

- Design mobile-first and responsively.
- Aim for a near-local application experience.
- Prefer optimistic writes, with rollback or reconciliation
  when requests fail.
- Cache and preload reads wherever practical.
- Provide immediate feedback for non-instant operations.
- Show progress for long-running operations where measurable.
- Avoid unnecessary database queries and data transfer.

### Layout Stability

Design for zero layout shift: once something is on screen, it
moves only as the direct result of what the user just did. Data
arriving, a slow request or a notice must never move it.

- Reserve space for loading, empty, failure and success states. Give images explicit dimensions and tables stable column widths.
- Check narrow and wide viewports with delayed responses. Avoid inserting late content above existing controls.

### Consistency

- Look for a shared control first. Use the same words and interaction patterns for the same operation everywhere.
- Confirm destructive actions, make error recovery obvious and keep keyboard focus predictable.

### Storybook

Storybook ships at `/storybook`. The application does not link to it.
Every component and page needs a matching story in `packages/web/stories`.
Mirror the subject or feature directories. A co-located component folder has one story alongside its peers.
Let Storybook derive titles from paths. Show normal, loading, empty, disabled and failure states as appropriate.
Use fake data only. Keep I/O in the container and supply story props directly.
The story test checks file parity and renders every story without network calls.

### Accessibility

- Use semantic HTML, labelled controls, meaningful headings and visible keyboard focus. Avoid hover-only information and colour-only status.
- Exercise journeys with keyboard and touch. Run Axe in Playwright at phone and desktop widths for new pages and panels.
- Fix violations at their source. Do not disable rules or exclude elements without explicit approval.

## Repository Layout

- `packages/core` (`@starter/core`) holds shared domain logic and API contracts.
- `packages/api` (`@starter/api`) holds Hono routes, Drizzle schema, migrations, and server entry points.
- `packages/web` (`@starter/web`) holds React, Vite and Storybook.
- `e2e` holds Playwright journeys. `scripts` contains the tested validation, coverage and sharding tools.

## Commands

Run commands from the repository root unless otherwise specified.

### Dependencies

- `npm ci` - install dependencies from the lockfile.
- `npm install <package>` - install a root dependency.
- `npm install -D <package>` - install a root dev dependency.
- `npm install <package> -w <workspace>` - install a workspace dependency.
- `npm install -D <package> -w <workspace>` - install a workspace dev dependency.

Always pin dependencies. Every version in a `package.json` is exact
(`4.6.7`), never a range (`^4.6.7`, `~4.6.7`, `>=4`) or a tag such as
`latest`. `.npmrc` sets `save-exact`, so `npm install <package>` pins
by itself; check any version you type by hand. The only exceptions
are this repository's own packages (`@starter/*`), which stay as `*`.
Commit `package-lock.json` with every change to a dependency.

### Development

- `npm run dev` - start the application.
- `npm run dev -w @starter/api` - start the backend.
- `npm run dev -w @starter/web` - start the frontend.
- `npm run storybook -w @starter/web` - start Storybook.

Local development starts with a fresh in-memory PostgreSQL database.

### Unit Testing

- `npm test -- <file>` - run a specific test file. Passes are not
  remembered for the commit hook.
- `npm test -- <directory>` - run tests matching a directory.
- `npm test -- <file> -t "<name>"` - run a specific test.
- `npm test -- --project <project> <file>` - run a test within a project.

### Journey Testing

- `npm run test:e2e -- <file>` - run a specific test file.
- `npm run test:e2e -- -g "<name>"` - run a matching journey.
- `npm run test:e2e -- <file> -g "<name>"` - run a journey within a file.
- `npm run test:e2e -- <file> --debug` - debug a test.
- `npm run test:e2e -- --list` - discover available tests.
- `npm run test:e2e:coverage` - report what the journeys cover, on demand
  only. See [README.md](README.md).

Playwright starts the application servers and
test database automatically.

### Static Checks

Use these commands only to investigate or resolve a specific failure.

- `npm exec -- oxlint <files>` - check native rules and compatible plugins.
- `npm exec -- eslint <files>` - lint specific files with the rules
  that only CI runs.
- `npm exec -- eslint <files> --fix` - fix lint errors.
- `npm exec -- oxfmt --check <files>` - check formatting.
- `npm exec -- oxfmt --write <files>` - format specific files.
- `npm run typecheck -w <workspace>` - type-check a workspace.

Do not automatically fix or format unrelated files.

### Database

- `npm run db:generate` - generate database migrations.

CI applies new migrations to production just before it promotes a release. The version
already live must keep working with the migrated database, so remove a column or table only
in a release after the one that stops using it.

### CI

- `gh run list --branch main --limit 5` - discover recent CI runs.
- `gh run watch <run-id> --exit-status` - monitor a CI run.
- `gh run view <run-id> --log-failed` - investigate failures.

Production deployment is handled by CI after bootstrap. Do not manually deploy.
