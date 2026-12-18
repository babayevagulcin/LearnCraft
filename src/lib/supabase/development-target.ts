type Environment = Readonly<Record<string, string | undefined>>;

export function presentationDemoEnabled(env: Environment = process.env) {
  if (env.VERCEL_ENV !== "preview" || env.LEARNCRAFT_VERCEL_DEMO !== "1") return false;
  const { projectRef } = hostedDevelopmentConfig(env);
  if (projectRef !== "slvqwmvtxwijsrumjyfz") throw new Error("The presentation preview requires learncraft-dev");
  return true;
}

export function hostedDevelopmentTarget(env: Environment = process.env) {
  const projectRef = env.LEARNCRAFT_HOSTED_DEV_PROJECT_REF?.trim();
  const url = env.LEARNCRAFT_HOSTED_DEV_SUPABASE_URL?.trim();
  if (!projectRef || !/^[a-z0-9]{20}$/.test(projectRef) || !url) {
    throw new Error("Set the dedicated hosted development Supabase project reference and URL");
  }

  const expected = `https://${projectRef}.supabase.co`;
  if (url !== expected && url !== `${expected}/`) {
    throw new Error("The hosted development URL must match the configured Supabase project reference");
  }
  return { projectRef, url: expected };
}

export function hostedDevelopmentConfig(env: Environment = process.env) {
  const target = hostedDevelopmentTarget(env);
  const key = env.LEARNCRAFT_HOSTED_DEV_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!key?.startsWith("sb_publishable_")) {
    throw new Error("Use the dedicated development project's publishable Supabase key");
  }
  return { ...target, key };
}

export function catalogMode(env: Environment = process.env) {
  if (presentationDemoEnabled(env)) return "hosted";
  const local = env.LEARNCRAFT_LOCAL_CATALOG === "1";
  const hosted = env.LEARNCRAFT_HOSTED_DEV_CATALOG === "1";
  if (local && hosted) throw new Error("Enable only one LearnCraft development catalog");
  if (hosted) {
    if (env.NODE_ENV === "production" || env.VERCEL_ENV === "production") {
      return "fixture";
    }
    return "hosted";
  }
  return local ? "local" : "fixture";
}

export function assertHostedOperationApproved(projectRef: string, operation: "seed-export" | "integration-test", args: readonly string[]) {
  if (args.length !== 2 || !args.includes(`--approve-project=${projectRef}`) || !args.includes(`--approve-operation=${operation}`)) {
    throw new Error(`Review the dedicated development target and pass --approve-project=<project-ref> --approve-operation=${operation}`);
  }
}
