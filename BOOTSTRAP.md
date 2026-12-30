# Launch an application from this template

Run this once, from inside a repository that the owner has **already created** with GitHub's **Use this template** button and cloned. The goal is for the next push to main to build, test and promote a working application. Do not provision anything against the template repository or reuse another application's project link, tokens or database. Keep secrets out of chat, command history, logs and Git. Leave deployment disabled until all checks below pass.

## 1. Verify the repository

Use Node 22, npm, Git, GitHub CLI, jq, Bash and shasum. Authenticate with `gh auth login` if needed. Run every command in this guide at the repository root in the same Bash session, unless told otherwise.

```sh
gh auth status
git remote get-url origin
gh repo view --json nameWithOwner,isTemplate,defaultBranchRef,viewerPermission
```

Stop if `isTemplate` is true or the repository is `benwainwright/ai-project-template`. That is the template itself, so ask the owner to create a repository from it and start again there. Otherwise, ensure the origin matches `nameWithOwner`, the default branch is main, and the authenticated account has admin access. Enable GitHub Actions and allow the actions used in `.github/workflows`. Review project hooks before trusting them, then install the dependencies.

```sh
npm ci
npx vercel whoami
npx vercel teams ls
```

Use `npx vercel login` if needed. Have the owner complete interactive logins. If a pre-existing `.vercel/project.json` points elsewhere, stop and resolve the mismatch.

## 2. Choose the names

Ask the owner what the application is called, and wait for their answer. You can suggest names, but do not pick one for them or assume that the repository name is the app name. Confirm these values together:

- The **app name** that people see, such as `Meal Planner`.
- A **short name** for the home screen, ideally 12 characters or fewer. Use the app name if it fits.
- A one-sentence **description** of the app.
- The **Vercel project name**. Default to the app name in lowercase with hyphens, such as `meal-planner`.
- The **Vercel team slug**.

```sh
export REPO="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
export TEAM=VERCEL-TEAM-SLUG
export PROJECT=NEW-VERCEL-PROJECT
```

Replace the template's name, following the delivery workflow in [AGENTS.md](AGENTS.md):

| File                                       | Change                                                                           |
| ------------------------------------------ | -------------------------------------------------------------------------------- |
| `packages/web/index.html`                  | `<title>` to the app name, and `apple-mobile-web-app-title` to the short name    |
| `packages/web/public/manifest.webmanifest` | `name`, `short_name` and `description`                                           |
| `packages/web/public/sw.js`                | The fallback notification title, `'Starter'`, to the app name                    |
| `package.json`                             | `name` to the lowercase, hyphenated app name, and `description`                  |
| `package-lock.json`                        | Run `npm install --package-lock-only` to copy the new package name               |
| `README.md`                                | The heading and introduction. Remove the paragraph about launching a new project |

Leave the `@starter/*` package names and the `starter-shell` cache name alone. They are internal, and code and tests depend on them. Commit and push the change. Deployment is still disabled, so CI only runs the checks. Pull it into the main checkout before continuing.

## 3. Create and link the Vercel project

Use a free database plan where available. Stop for approval before accepting charges or legal terms. If a step has already completed, verify its result and reuse the new project's resources.

```sh
npx vercel project create "$PROJECT" --scope "$TEAM"
npx vercel link --yes --project "$PROJECT" --scope "$TEAM"
npx vercel project inspect "$PROJECT" --scope "$TEAM"
jq '{projectId, orgId}' .vercel/project.json
```

Confirm the IDs belong to the intended new project. Use the repository root, Node 22, and the build and output settings in `vercel.json`. Do not import the repository through Vercel Git or deploy locally. GitHub Actions controls production.

## 4. Create and connect a fresh PostgreSQL database

```sh
npx vercel integration add neon --help
npx vercel integration add neon --name "$PROJECT-db" -e production --no-env-pull --scope "$TEAM"
npx vercel env ls production --scope "$TEAM"
```

Choose a region near London to match `lhr1`. Confirm the new resource is connected only to this project's Production environment. If CLI provisioning is unavailable, use **Storage → Create Database → Neon** in the linked Vercel project, then connect the new resource to Production. Use no variable prefix. Verify that `DATABASE_URL` is the pooled connection and `DATABASE_URL_UNPOOLED` is the direct connection for the same database. If either is missing, fix the integration before continuing.

## 5. Migrate and verify the database

Run the checked-in migration once with the direct connection, then read the seed over the pooled connection used by the function. These commands use Vercel's environment in a subprocess. They do not require an environment file. Clear stale shell overrides first.

```sh
unset DATABASE_URL DATABASE_URL_UNPOOLED
npx vercel env run -e production --scope "$TEAM" -- npm run db:migrate -w @starter/api
npx vercel env run -e production --scope "$TEAM" -- node --input-type=module -e '
  import pg from "pg"
  if (!process.env.DATABASE_URL) throw Error("Missing DATABASE_URL")
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  try {
    const result = await client.query("select message from greetings where id = 1")
    if (result.rows[0]?.message !== "Hello from PostgreSQL") throw Error("Seed missing")
    console.log("Seed verified")
  } finally {
    await client.end()
  }'
```

Require a successful migration and **Seed verified**. Drizzle tracks applied migrations, so rerunning the migration is safe. Never reset a database to fix a failed migration.

Create the administrator, who approves everyone else's account. Have the owner run this in their own terminal, so that the password stays out of chat and command history. It needs at least 12 characters. Running it again with the same email resets the password and ends that person's sessions.

```sh
read -r -p 'Administrator email: ' ADMIN_EMAIL
read -r -s -p 'Administrator password: ' ADMIN_PASSWORD
export ADMIN_EMAIL ADMIN_PASSWORD
npx vercel env run -e production --scope "$TEAM" -- npm run admin:create -w @starter/api
unset ADMIN_EMAIL ADMIN_PASSWORD
```

## 6. Configure GitHub Actions

Create the **production** environment in the repository under Settings → Environments. The GitHub plan must support environments for that repository's visibility. Restrict deployment to main. For unattended deployment, leave required reviewers and wait timers off unless the owner requires them.

Have the owner create a [Vercel access token](https://vercel.com/account/tokens) scoped to the team with access to this project. Have them enter it in the hidden GitHub CLI prompt below or add it directly as the production environment secret. Do not paste it into chat. The database credentials stay in Vercel.

```sh
gh secret set VERCEL_API_TOKEN --env production --repo "$REPO"
gh variable set VERCEL_ORG_ID --env production --repo "$REPO" --body "$(jq -er .orgId .vercel/project.json)"
gh variable set VERCEL_PROJECT_ID --env production --repo "$REPO" --body "$(jq -er .projectId .vercel/project.json)"
gh secret list --env production --repo "$REPO"
gh variable list --env production --repo "$REPO"
```

Compare the IDs to step 3. Confirm the token name is present and the token can deploy and promote for that team. Check the CI run for the naming commit from step 2. Resolve failures before enabling deployment. Set this final flag at **repository** scope, because GitHub evaluates the job condition before loading environment variables.

```sh
gh variable set DEPLOY_ENABLED --repo "$REPO" --body true
gh variable get DEPLOY_ENABLED --repo "$REPO"
```

## 7. Verify the first release

The next push to main now triggers deployment. To prove the wiring without inventing a commit, dispatch CI on the current main if the owner wants a release now.

```sh
gh workflow run ci.yml --repo "$REPO" --ref main
gh run list --repo "$REPO" --workflow ci.yml --branch main --limit 5
gh run watch RUN_ID --repo "$REPO" --exit-status
```

Match the run to the intended commit. Require both **Upload to Vercel** and **Deploy to Vercel** to succeed. Skipped jobs mean no deployment. Check the production domain shown by Vercel, not the temporary upload URL. Have the owner check that the browser tab shows the app name, sign in as the administrator and add something to the inbox, then open `/storybook` and inspect the HomePage story. From a shell, verify that the API answers at the actual production origin and refuses anonymous reads.

```sh
curl -fsS "$PRODUCTION_ORIGIN/api/session" | jq -e '.user == null'
test "$(curl -s -o /dev/null -w '%{http_code}' "$PRODUCTION_ORIGIN/api/greeting")" = 401
```

If the site is protected, use an authenticated browser. On failure inspect `gh run view RUN_ID --repo "$REPO" --log-failed` and Vercel function logs. Fix configuration and rerun CI. Do not manually promote a failed build. Report the app name, repository, project, database name, production URL, commit and run link, omitting credentials. If no release ran, report the project as configured and awaiting its first deployment.

References include [Vercel integrations](https://vercel.com/docs/integrations/install-an-integration/product-integration), [Vercel environment commands](https://vercel.com/docs/cli/env), [GitHub environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) and [GitHub templates](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template).
