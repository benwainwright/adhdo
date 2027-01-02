# ADHDo

A to-do app designed for people with ADHD, built as a React application with a typed Hono API and PostgreSQL.

## What it does

### Inbox

People can capture anything on their mind in a private inbox with one field, and nothing else to decide. On Android, once the app is installed, anything can be shared to it from another app. An item that can’t be saved stays on screen until it can be.

Later, each item can become a task, a project or a responsibility, be kept as a note or be discarded. The inbox shows one item at a time and stops after three, and one tap on a size turns an item into a task.

### Tasks, projects and responsibilities

For a task, a real deadline is kept apart from when someone hopes to do something, and a hope that passes is never shown as late. A task can be kept back until a date, then comes up sooner for the week after it arrives. It can also be kept to some days of the week, such as weekdays. Weekly planning includes it if any day left in the week suits it, and a real deadline that’s close shows whatever the day. Tasks can be done, put off, marked as waiting on someone or let go, and each of those can be undone.

**Projects** hold steps, ask for the next small one when there is none, and can be paused without losing anything.

**Responsibilities** come round again, counted from when they were last done, so a missed one is offered once and never piles up.

### Home

Home asks how much energy someone has, then suggests up to three things that fit and says why. More energy brings bigger tasks and the projects that matter most to the front. Once something has been in the inbox for two days, Home mentions it below the suggestions.

The list only gets shorter as the day goes on. Anything finished today takes one off it, wherever it was finished, and changing the energy answer doesn’t fill it up again. “Suggest more” is the only thing that makes it longer: it adds two, and the list counts down from there.

The energy question comes first on the page, below only what a reminder has just suggested, and each suggestion shows only “Done” and “Show another”, with putting it off or breaking it into smaller steps under “…”. Resting is a fine answer. Real deadlines that are close always show there, whatever the answer, and a big one asks for a 10-minute first step, which then joins the suggestions. Small tasks move up the longer they wait. After a long day in the calendar, low energy brings one suggestion instead of three, and Home says that nothing at all is fine too.

### Week

Week shows what moved in the last week and proposes a small plan for the next one, which only counts once someone has changed it to suit them and approved it. The plan is sized to the room in the week, and Week says how it worked that out. Full days don’t count. A day with five hours or more in the calendar counts for half, and so does a weekday when someone has usually said that they’re low on energy. Some evenings are kept free whatever happens: two a week, unless **Settings** says otherwise. An empty week is allowed, and nothing carries over as debt.

The plan is the start of a conversation. From Wednesday, Home and Week ask how the rest of the week feels: carry on, make it smaller, or add one more thing. From Friday they look back at what moved and ask whether anything should carry on, with letting go as the default. The next plan starts from what really happened: it’s gentle after a week that didn’t go to plan, keeps close to what fitted after a slow one, puts anything carried on first, and says when it looks like more than the week has room for.

A task that keeps being put off leaves the suggestions and is asked about instead: whether it’s too big, hard to start, tiring, long, dreaded or waiting on someone. The second time something is put off, there’s an optional question about what’s in the way. The answer changes what happens next: something too big or unclear comes back as a request for a first step, something tiring waits for more energy, something long waits for a free hour, and dreaded things only ever come up one at a time. A task left for three weeks, or a project that hasn’t moved for a month, gets one gentle question: does it still matter? Weekly planning also asks about anything left waiting for two weeks or paused for four, and every plan starts with the real deadlines of that week.

Someone who comes back after a week or more away is welcomed and offered a small week, picked in one tap, with nothing to catch up on.

### Reminders, rest and the calendar

**Reminders** can come to a phone or computer a few times a week, at times each person chooses, and stay out of quiet hours. A midweek one suggests one small thing and opens on it, but names it only for someone who has asked to see that on the lock screen. They can be snoozed for an hour or stopped for a week, and never build up. When the evening for weekly planning is full, that reminder is offered again over the next three days.

Days can be kept for **rest**, when nothing is suggested apart from real deadlines. A **calendar** can be connected so that suggestions fit around what’s already in it, and a full day asks for nothing.

## Run locally

Use Node 22, npm, Git, Bash, jq and shasum. From the repository root, run the following commands.

```sh
npm ci
npm run dev
```

Open [the app](http://localhost:5173) and sign in as `admin@example.com` with the password `local-admin-only`. The API migrates a fresh in-memory PGlite database at startup and creates that administrator. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local` to use other details. No external accounts or secrets are needed. Restarting the API resets local data, including registrations and sessions.

Run `npm run storybook -w @starter/web` for [Storybook](http://localhost:6006). The production build includes the same catalogue under `/storybook`.

## Testing and formatting

`npm ci` installs the pinned Bun runtime. Run `npm test -- packages/api/test/app.test.ts` for one file or `npm test -- --project web` for the browser unit tests. The runner starts an isolated Bun process for each file. It enables jsdom for web tests and records Istanbul coverage for `npm run test:coverage`. CI checks every test file ran and requires full statement, line, function and branch coverage.

VS Code uses the Oxc extension for Oxlint and Oxfmt. Run `npm run format` to format at 100 columns. Agent edits are checked with Oxlint and typechecked as they are saved, and the commit hook runs Oxlint on the staged files. CI also runs ESLint for rules that still need it, including the test lint plugin configured for `bun:test`.

## Where things live

| Directory       | Responsibility                                                     |
| --------------- | ------------------------------------------------------------------ |
| `packages/core` | Shared Zod contract and types                                      |
| `packages/api`  | Hono API, local server, production function and Drizzle migrations |
| `packages/web`  | Vite, React Compiler, Ant Design, Storybook and browser tests      |
| `e2e`           | Desktop and phone Playwright journeys with Axe                     |
| `scripts`       | Change-aware checks, test selection, timing, sharding and coverage |
| `.github`       | CI, manual journey coverage and gated Vercel promotion             |

In every package, `test` is laid out like `src`.

**`packages/core/src`** has no I/O. Other packages import it only through `index.ts`.

| Folder                              | What it holds                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| `work`                              | Tasks, projects, responsibilities and the inbox, with deadlines and stuck work  |
| `suggestions`                       | Check-ins, and choosing what to suggest for the energy and time someone has     |
| `planning`                          | Weekly plans and the proposals behind them                                      |
| `reminders`, `calendar`, `accounts` | When to remind and what to say, free and busy time, and accounts and their keys |

**`packages/api/src`** has a folder of routes for each subject, such as `tasks` or `calendar`.

| Folder     | What it holds                                                                    |
| ---------- | -------------------------------------------------------------------------------- |
| `database` | The Drizzle schema. The migrations made from it are in `packages/api/drizzle`    |
| `data`     | One repository for each table, and `withData`, which gives routes access to them |
| `app`      | ETags and request parsing, shared by all routes                                  |
| `mcp`      | The tools that an assistant can use                                              |

**`packages/web/src`** goes from a route, which loads data, to a page, which lays it out, to components.

| Folder                | What it holds                                                                      |
| --------------------- | ---------------------------------------------------------------------------------- |
| `app`                 | Startup: signing in, the theme, the cache and the list of routes                   |
| `routes`, `pages`     | Each screen: its route connects the data and actions, and its page arranges them   |
| `components/core`     | General controls, such as buttons and dialogs                                      |
| `components/domain`   | Pieces that several features share, by subject                                     |
| `components/features` | Everything else on a screen, by feature                                            |
| `data`                | Hooks that load and save, by subject. `useCommands` is behind every save and undo  |
| `hooks`, `lib`        | Hooks and helpers that belong to no subject, such as the clock and date formatting |

Read [AGENTS.md](AGENTS.md) before developing. Review the project hooks in your agent client. In Codex, open `/hooks` and inspect the four project entries. The adapter passes each patch path to the same scripts Claude uses. Keep both hidden directories. Git hooks are installed by `npm ci`.

## Accounts

Anyone can register with an email and a password of at least 12 characters. The account stays pending, and can't sign in, until an administrator approves it from the **Accounts** list under **Settings**. Registering never creates an administrator. In production, create or reset one with `admin:create`, as shown in [BOOTSTRAP.md](BOOTSTRAP.md). Resetting one ends its sessions.

Every API path needs a session unless it is listed in `PUBLIC_PATHS` in [authentication.ts](packages/api/src/accounts/authentication.ts), and `/api/accounts` needs an administrator. Passwords are hashed with scrypt. Sessions last 30 days, in an HttpOnly cookie whose hash is stored in the database.

The app sends no email, so it doesn't prove that people own the address they register. Check who they are before approving them. There is no password reset or limit on sign-in attempts, so add them before opening an app to the public.

## Reminders

Vercel Cron calls `/api/cron/reminders` every 15 minutes between 06:00 and 22:59 UTC, as set in [vercel.json](vercel.json). Each run saves the reminders that are due, then sends them with Web Push. A reminder is sent once however often the job runs, is tried up to four times if nothing gets through, and is dropped if it is no longer useful by then. It runs only in the daytime so that the database can sleep.

Production needs two environment variables. Without them the app works, and **Settings** says that reminders haven’t been set up.

| Variable           | Value                                                                      |
| ------------------ | -------------------------------------------------------------------------- |
| `CRON_SECRET`      | A long random string. Vercel sends it with each scheduled request.         |
| `PUSH_PRIVATE_KEY` | A P-256 private key as 32 base64url bytes. The public key comes from this. |

Changing `PUSH_PRIVATE_KEY` stops reminders on every device until each is turned on again. The local server uses a fake push service, so nothing is really sent.

## Calendar

Anyone can connect Google Calendar from **Settings**. The app asks for read-only access to events (`calendar.events.readonly`), reads the main calendar for the next four weeks, and keeps only each event’s title and times. The token and the events are encrypted in the database, and disconnecting deletes both. Titles never appear in notifications. The calendar is read again when it is over 15 minutes old. If it can’t be read for six hours, the app says that it doesn’t know how free someone is.

Production needs three environment variables. Without them the app works, and **Settings** says that calendars haven’t been set up.

| Variable               | Value                                                              |
| ---------------------- | ------------------------------------------------------------------ |
| `GOOGLE_CLIENT_ID`     | The ID of a **Web application** OAuth client in Google Cloud.      |
| `GOOGLE_CLIENT_SECRET` | That client’s secret.                                              |
| `CALENDAR_SECRET`      | A long random string. Changing it means everyone has to reconnect. |

In the same Google Cloud project, turn on the Google Calendar API, and give the client the redirect URI `https://<production host>/api/calendar/callback`. While the OAuth app’s status is **Testing**, Google ends each connection after seven days, so publish it. The local server uses a fake calendar with one event, so it needs none of this.

## Keys for other apps

Under **Settings**, people can create a key that lets another app act for them. The key is shown once, only its hash is stored, and it stops working when it is removed. [is-key-allowed.ts](packages/api/src/access-keys/is-key-allowed.ts) lists what each kind of key can reach. No key can approve a weekly plan, or reach accounts, preferences, the calendar or other keys.

- **For a phone shortcut.** A key that can only add to the inbox works with `POST /api/inbox`, the header `Authorization: Bearer <key>` and a JSON body such as `{ "text": "book dentist" }`. In the iPhone’s Shortcuts app, use **Ask for Input** or **Dictate Text**, then **Get Contents of URL**.
- **For an assistant.** The MCP server at `/api/mcp` offers each kind of change as a tool. In Claude Code, run `claude mcp add --transport http adhdo https://<production host>/api/mcp --header "Authorization: Bearer <key>"`. Clients that can only sign in with OAuth can’t connect yet.

When you add or change a route for the inbox, tasks, projects or responsibilities, update its tool in `packages/api/src/mcp/tools`. A test fails for a route that has neither a tool nor a reason not to have one.

## Declaring route data

Register repository instances once with `createWithData`. Install `requireEtag` after authentication and authorisation. Each handler gets only the repositories it declares as its first argument, followed by the Hono context. When responses differ by user, pass `requireEtag` a function that returns the authenticated user's ID, as `createApp` does with `findOwner`. Without it, two users of one browser can share a cached response.

```ts
const withData = createWithData({ users, posts });

app.get(
  '/posts',
  withData(
    { read: ['posts'], addToEtag: (context) => context.req.header('language') },
    async ({ posts }, context) => context.json(await posts.listPosts()),
  ),
);
```

TypeScript filters methods by name. Use `read` for queries like `findUser` and `listPosts`, `write` for mutations like `savePost`, and `readWrite` for the full instance. These types leave the runtime instances intact. Any write access or an empty declaration sets `Cache-Control: no-store`.

For a table-backed repository, extend `Repository<typeof posts>` and call `super(database, posts)` with the Drizzle table. The base class derives the revision key from the table's name and throws when no revision is tracked for it, as for a table outside the `public` schema. Read-only GETs share one revision query per database and hash only the selected revisions and optional request input within the existing owner, URL and build scope. Declare every table that can change the result, including joined tables. The [tasks repository](packages/api/src/data/tasks-repository.ts) inherits `getRevision()` from the base class. A write to any task invalidates the tag.

The migration runners install statement triggers on public tables other than `data_version`. PGlite also registers tables as they are created. On PostgreSQL roles without event trigger privileges, create tables through migrations so the post-migration installer runs before serving requests. CI migrates the production database just before it promotes a release.

## Delivery

The commit hook checks affected code. GitHub Actions builds the app and Storybook, lints in parallel, checks 100% merged unit coverage and runs Chromium journeys. The unit tests and the journeys each run on two machines, and the run’s summary page has one table for each kind. Increase the matrices when the suite grows. The manual **End-to-end coverage** workflow reports what journeys exercise without deploying.

After bootstrap, successful mainline runs apply any new migrations to the production database, then promote the prebuilt artifact. If a migration fails, nothing is promoted. The Vercel Git integration is disabled to prevent a second deployment path. For later schema changes, generate, review and commit the migration with the code that needs it. The version already live runs against the migrated database until the promotion finishes, and for longer if the promotion fails, so every migration must work with it. Remove a column or table only in a release after the one that stops using it.
