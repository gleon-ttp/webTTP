import { validateContact, type ContactPayload } from "@/lib/contact";

/**
 * Contact endpoint.
 *
 * Sends the enquiry through Resend (https://resend.com) when these variables are set:
 *   RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL
 * Without them it answers 503 { code: "not_configured" } and nothing is sent:
 * the form tells the visitor so instead of pretending.
 */
export async function POST(req: Request) {
  let body: Partial<ContactPayload>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ code: "bad_request" }, { status: 400 });
  }

  // Bots fill the hidden field; accept silently and drop.
  if (body.website) return Response.json({ code: "ok" });

  const errors = validateContact(body);
  if (Object.keys(errors).length) return Response.json({ code: "invalid", errors }, { status: 422 });

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return Response.json({ code: "not_configured" }, { status: 503 });
  }

  const text = [
    `Nome: ${body.name}`,
    `Email: ${body.email}`,
    `Azienda: ${body.company || "—"}`,
    `Tipo di progetto: ${body.projectType}`,
    "",
    String(body.message),
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: body.email,
        subject: `Nuova richiesta dal sito — ${body.projectType}`,
        text,
      }),
    });
    if (!res.ok) return Response.json({ code: "send_failed" }, { status: 502 });
    return Response.json({ code: "ok" });
  } catch {
    return Response.json({ code: "send_failed" }, { status: 502 });
  }
}
