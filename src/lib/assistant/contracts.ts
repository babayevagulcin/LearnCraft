export const assistantLimit = 500;
export const assistantTopics = ["about", "registration", "applications", "instructor", "catalog", "outside"] as const;
export type AssistantTopic = (typeof assistantTopics)[number];
export type AssistantListing = { slug: string; kind: "course" | "workshop"; title: string; price: number };
export type AssistantReply = { topic: AssistantTopic; listings: AssistantListing[] };
export type AssistantError = "invalid" | "unavailable" | "limited" | "failed";
