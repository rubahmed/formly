import { createAdminClient } from "@/lib/supabase/admin";
import { readDeviceId } from "@/lib/device";
import type { CitationSource } from "@/lib/citations";
import type { ChatEscalation } from "@/app/api/chat/route";

export const runtime = "nodejs";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type SessionRow = {
  id: string;
  document_id: string | null;
  title: string | null;
  language: string;
  created_at: string;
  updated_at: string;
  documents: { file_name: string | null; form_type: string | null } | null;
};

type MessageRow = {
  id: string;
  role: "user" | "assistant";
  content: string;
  message_meta: { citations?: CitationSource[]; escalation?: ChatEscalation } | null;
  created_at: string;
};

const notFound = () =>
  Response.json({ error: "Chat session not found" }, { status: 404 });

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return Response.json({ error: "Invalid session id" }, { status: 400 });
  }

  const deviceId = await readDeviceId();
  if (!deviceId) return notFound();

  const supabase = createAdminClient();

  // Only sessions created on this device.
  const { data: sessionData, error: sessionError } = await supabase
    .from("chat_sessions")
    .select(
      "id, document_id, title, language, created_at, updated_at, documents(file_name, form_type)",
    )
    .eq("id", id)
    .eq("user_id", deviceId)
    .maybeSingle();

  if (sessionError) {
    return Response.json(
      { error: "Could not load chat session", details: sessionError.message },
      { status: 500 },
    );
  }
  if (!sessionData) return notFound();

  const session = sessionData as unknown as SessionRow;

  const { data: messageData, error: messagesError } = await supabase
    .from("messages")
    .select("id, role, content, message_meta, created_at")
    .eq("session_id", id)
    .order("created_at", { ascending: true });

  if (messagesError) {
    return Response.json(
      { error: "Could not load messages", details: messagesError.message },
      { status: 500 },
    );
  }

  const messages = (messageData ?? []) as MessageRow[];

  return Response.json({
    session: {
      id: session.id,
      documentId: session.document_id,
      title: session.title,
      language: session.language,
      createdAt: session.created_at,
      updatedAt: session.updated_at,
      documentName: session.documents?.file_name ?? null,
      formType: session.documents?.form_type ?? null,
    },
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      citations: m.message_meta?.citations ?? [],
      escalation: m.message_meta?.escalation,
      createdAt: m.created_at,
    })),
  });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return Response.json({ error: "Invalid session id" }, { status: 400 });
  }

  const deviceId = await readDeviceId();
  if (!deviceId) return notFound();

  const supabase = createAdminClient();

  const { data: session } = await supabase
    .from("chat_sessions")
    .select("id, document_id")
    .eq("id", id)
    .eq("user_id", deviceId)
    .maybeSingle();
  if (!session) return notFound();

  // Deletes the session and (via cascade) its messages.
  const { error } = await supabase
    .from("chat_sessions")
    .delete()
    .eq("id", id)
    .eq("user_id", deviceId);

  if (error) {
    return Response.json(
      { error: "Could not delete chat session", details: error.message },
      { status: 500 },
    );
  }

  // If no other chat uses this upload, delete the document, its action items
  // (cascade) and the stored file too, so nothing about it is kept.
  if (session.document_id) {
    const { count } = await supabase
      .from("chat_sessions")
      .select("id", { count: "exact", head: true })
      .eq("document_id", session.document_id);
    if (!count) {
      const { data: doc } = await supabase
        .from("documents")
        .select("storage_path")
        .eq("id", session.document_id)
        .eq("user_id", deviceId)
        .maybeSingle();
      if (doc?.storage_path) {
        await supabase.storage.from("documents").remove([doc.storage_path]);
      }
      await supabase
        .from("documents")
        .delete()
        .eq("id", session.document_id)
        .eq("user_id", deviceId);
    }
  }

  return new Response(null, { status: 204 });
}
