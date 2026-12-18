# LearnCraft presentation preview

Use this branch to deploy the read-only presentation build from the Vercel Dashboard. The branch disables push-triggered Vercel deployments. Use **Create Deployment** with the branch name after setting the Preview variables.

In the dashboard, create a separate empty Hobby project named learncraft-presentation. Connect the existing babayevagulcin/LearnCraft repository. Keep main as the production branch on the new project. Leave the existing production project and its Git connection and domain untouched.

Set these variables in the new project's Preview environment, scoped to codex/learncraft-presentation if the dashboard offers branch scoping.

| Variable | Value |
| --- | --- |
| LEARNCRAFT_VERCEL_DEMO | 1 |
| LEARNCRAFT_HOSTED_DEV_PROJECT_REF | slvqwmvtxwijsrumjyfz |
| LEARNCRAFT_HOSTED_DEV_SUPABASE_URL | https://slvqwmvtxwijsrumjyfz.supabase.co |
| LEARNCRAFT_HOSTED_DEV_SUPABASE_PUBLISHABLE_KEY | Publishable API key from learncraft-dev, entered directly in Vercel |

Keep Vercel's system environment variables enabled so the app receives VERCEL_ENV=preview. Use the Next.js preset with Node 22 or later. Leave Auth, Gemini, and deployment secrets out of the project.

From Deployments, select Create Deployment, enter codex/learncraft-presentation and verify the target is Preview before continuing. Use the generated URL after the build is ready. For an audience that should not sign in to Vercel, use the Preview's free shareable link option if available, or disable deployment protection only on the isolated presentation project.
