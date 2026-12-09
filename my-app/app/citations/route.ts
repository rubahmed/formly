import { createAdminClient } from "@/lib/supabase/admin";
import { readDeviceId } from "@/lib/device";
import {
  uniqueCitationSources,
  type CitationSource,
} from "@/lib/citations";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const sessionId = new URL(req.url).searchParams.get("sessionId");
  if (!sessionId) return Response.json({ sources: [] });

  const deviceId = await readDeviceId();
  if (!deviceId) return Response.json({ sources: [] });

  const supabase = createAdminClient();

  // Only sessions created on this device.
  const { data: session } = await supabase
    .from("chat_sessions")
    .select("id")
    .eq("id", sessionId)
    .eq("user_id", deviceId)
    .maybeSingle();
  if (!session) return Response.json({ sources: [] });

  // Latest assistant message for this session.
  const { data, error } = await supabase
    .from("messages")
    .select("id, message_meta")
    .eq("session_id", sessionId)
    .eq("role", "assistant")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    console.log("[citations] no message found:", error?.message);
    return Response.json({ sources: [] });
  }
  const meta = data.message_meta as { citations?: CitationSource[] } | null;
  const sources = uniqueCitationSources(meta?.citations ?? []);
  return Response.json({ sources, messageId: data.id });
}
