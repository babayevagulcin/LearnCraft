import { answerQuestion, assistantConfig, AssistantProviderError, createAssistantBudget, readQuestion } from "@/lib/assistant/server";
import type { AssistantError } from "@/lib/assistant/contracts";

export const runtime = "nodejs";
const globals = globalThis as typeof globalThis & { learncraftAssistantBudget?: ReturnType<typeof createAssistantBudget> };
const existingBudget = globals.learncraftAssistantBudget;
// During a development hot reload, an older budget may lack the retry interval method.
const budget = existingBudget?.retryAfter ? existingBudget : (globals.learncraftAssistantBudget = createAssistantBudget());
const headers = { "Cache-Control": "no-store" };

function error(code: AssistantError, status: number, retryAfter = 60) {
  return Response.json({ error: code }, { status, headers: status === 429 ? { ...headers, "Retry-After": String(retryAfter) } : headers });
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return error("invalid", 403);
  const input = await readQuestion(request);
  if (!input) return error("invalid", 400);
  try {
    const config = assistantConfig();
    if (!config) return error("unavailable", 503);
    const release = budget.reserve();
    if (!release) return error("limited", 429, budget.retryAfter());
    try {
      return Response.json(await answerQuestion(config, input), { headers });
    } finally {
      release();
    }
  } catch (cause) {
    if (cause instanceof AssistantProviderError) {
      return cause.state === "limited" ? error("limited", 429, cause.retryAfter) : error("unavailable", 503);
    }
    return error("failed", 502);
  }
}
