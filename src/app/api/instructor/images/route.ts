import { randomUUID } from "node:crypto";
import { developmentAuthConfig } from "@/lib/auth/config";
import { instructorSession } from "@/lib/instructor/data";
import { listingIdentifier } from "@/lib/learner/records";

const limit = 5 * 1024 * 1024;
const reply = (result: string, status: number) => Response.json({ result }, { status, headers: { "Cache-Control": "no-store" } });

function imageFormat(bytes: Uint8Array) {
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return ["jpg", "image/jpeg"] as const;
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) return ["png", "image/png"] as const;
  const text = new TextDecoder().decode(bytes);
  if (text.startsWith("RIFF") && text.slice(8, 12) === "WEBP") return ["webp", "image/webp"] as const;
  return null;
}

export async function POST(request: Request) {
  const config = developmentAuthConfig();
  if (!config || request.headers.get("origin") !== config.origin) return reply("unavailable", 403);
  const session = await instructorSession(true);
  if (!session) return reply("unavailable", 403);
  const length = Number(request.headers.get("content-length"));
  if (length <= 0 || length > limit + 32768) return reply("imageInvalid", 413);
  const form = await request.formData().catch(() => null);
  const id = form?.get("listing");
  const file = form?.get("image");
  const alt = String(form?.get("alt") ?? "").trim();
  if (!listingIdentifier(id) || !(file instanceof File) || file.size > limit || !alt || alt.length > 180) return reply("imageInvalid", 400);
  const spec = imageFormat(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (!spec || spec[1] !== file.type) return reply("imageInvalid", 400);
  const { data, error } = await session.client.from("listings").select("id,listing_images(position)")
    .eq("id", id).eq("instructor_id", session.profile.id).eq("status", "draft").maybeSingle();
  if (error || !data) return reply("unavailable", 403);
  const used = new Set(data.listing_images.map((entry) => entry.position));
  const position = Array.from({ length: 12 }, (_, index) => index).find((index) => !used.has(index));
  if (position === undefined || used.size >= 12) return reply("imageLimit", 400);
  const path = `${session.user.id}/listing-${randomUUID()}.${spec[0]}`;
  const bucket = session.client.storage.from("listing-media");
  const uploaded = await bucket.upload(path, file, { contentType: spec[1], upsert: false });
  if (uploaded.error) return reply("failed", 502);
  const attached = await session.client.from("listing_images").insert({ listing_id: id, object_path: path, alt_az: alt, position });
  if (attached.error) {
    await bucket.remove([path]);
    return reply("failed", 409);
  }
  return reply("saved", 201);
}
