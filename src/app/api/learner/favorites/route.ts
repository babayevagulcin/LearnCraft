import { learnerSession } from "@/lib/learner/records";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const session = await learnerSession();
  if (session.status !== "authenticated") {
    return Response.json({ status: session.status }, { headers, status: session.status === "guest" ? 401 : 503 });
  }

  const listingIds: string[] = [];
  const size = 500;
  for (let offset = 0; ; offset += size) {
    const result = await session.client.from("favorites").select("listing_id")
      .eq("profile_id", session.user.id).order("listing_id").range(offset, offset + size - 1);
    if (result.error) return Response.json({ status: "failed" }, { headers, status: 503 });
    listingIds.push(...result.data.map(({ listing_id }) => listing_id));
    if (result.data.length < size) break;
  }
  return Response.json({ status: "authenticated", listingIds }, { headers });
}
