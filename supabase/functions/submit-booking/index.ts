import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  mobile: z.string().regex(/^[6-9]\d{9}$/),
  design: z.string().max(100),
  visitDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().max(500),
  token: z.string().min(1).max(2048),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return reply({ error: "Check the form and try again." }, 400);
  const b = parsed.data;

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  if (b.visitDate < today) return reply({ error: "Choose today or a later date." }, 400);

  const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret: Deno.env.get("TURNSTILE_SECRET_KEY")!, response: b.token }),
  });
  if (!(await check.json()).success) return reply({ error: "Spam check failed. Try again." }, 400);

  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")!)["default"],
  );

  let design: { id: string; name: string } | null = null;
  if (b.design !== "own") {
    const { data } = await db.from("designs").select("id, name").eq("slug", b.design).eq("is_active", true).maybeSingle();
    if (!data) return reply({ error: "That design is no longer available." }, 400);
    design = data;
  }

  const { error } = await db.from("stitching_bookings").insert({
    design_id: design?.id ?? null,
    name: b.name,
    mobile: b.mobile,
    visit_date: b.visitDate,
    notes: b.notes || null,
  });
  if (error) {
    console.error(error);
    return reply({ error: "Could not save the booking. Please call us." }, 500);
  }

  // The booking is saved even if the email fails.
  try {
    const mail = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Vivin Fashion <onboarding@resend.dev>",
        to: [Deno.env.get("NOTIFY_EMAIL")],
        subject: "New stitching booking",
        text: `Name: ${b.name}\nMobile: ${b.mobile}\nDesign: ${design?.name ?? "Own design"}\nVisit date: ${b.visitDate}\nNotes: ${b.notes || "-"}`,
      }),
    });
    if (!mail.ok) console.error("Resend", mail.status, await mail.text());
  } catch (e) {
    console.error("Resend", e);
  }

  return reply({ ok: true });
});
