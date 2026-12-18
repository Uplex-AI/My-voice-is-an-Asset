import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveContactMessage } from "@/lib/database";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let input: Record<string, unknown>;
  try { input = await request.json() as Record<string, unknown>; }
  catch { return NextResponse.json({ error: "Please complete the form and try again." }, { status: 400 }); }

  const fullName = String(input.fullName || "").trim();
  const email = String(input.email || "").trim();
  const phone = String(input.phone || "").trim();
  const reason = String(input.reason || "").trim();
  const messageText = String(input.message || "").trim();
  const validReasons = ["Guest Appearance", "Collaboration", "Share My Story", "Partnership", "General Enquiry", "Other"];
  if (fullName.length < 2 || fullName.length > 120) return NextResponse.json({ error: "Enter your full name." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (phone.length < 5 || phone.length > 50) return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
  if (!validReasons.includes(reason)) return NextResponse.json({ error: "Choose a reason for reaching out." }, { status: 400 });
  if (messageText.length < 5 || messageText.length > 5000) return NextResponse.json({ error: "Your message must be between 5 and 5,000 characters." }, { status: 400 });

  const persistent = Boolean(getDatabase());
  try {
    await saveContactMessage({ id: crypto.randomUUID(), fullName, email, phone, reason, message: messageText, createdAt: new Date().toISOString(), status: "New" });
  } catch (error) {
    console.error("Contact message could not be saved.", error);
    return NextResponse.json({ error: "Your message could not be saved right now. Please try again, or reach out by email or WhatsApp." }, { status: 503 });
  }
  return NextResponse.json({
    ok: true,
    persistent,
    message: persistent
      ? "Thank you for reaching out. Your message has been saved."
      : "Thank you for reaching out. This local preview keeps messages in memory only; set DATABASE_URL to save them permanently.",
  });
}
