import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [{ data: profile }, { data: latest }] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("member_id, whatsapp_number, whatsapp_verified, whatsapp_verified_at")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("vf_whatsapp_verifications")
      .select("id, whatsapp_number, verification_code, status, expires_at, reviewed_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return NextResponse.json({ profile, latest });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    phoneNumber?: string;
    action?: "generate" | "confirm_sent";
    verificationId?: string;
  };

  const { data: profile, error: profileError } = await supabase
    .from("vf_profiles")
    .select("member_id, whatsapp_number, whatsapp_verified")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  if (!profile) {
    return NextResponse.json(
      {
        error:
          "Profile row missing in vf_profiles for this user. Create a fresh account via /signup or check your vf_profiles SELECT RLS policy.",
      },
      { status: 404 }
    );
  }

  const cleanPhone = (body.phoneNumber ?? profile.whatsapp_number ?? "").trim();
  if (!/^\+\d{6,18}$/.test(cleanPhone.replace(/[\s-]/g, ""))) {
    return NextResponse.json(
      { error: "Enter a valid WhatsApp number with country code (e.g. +2348012345678)." },
      { status: 400 }
    );
  }

  if (body.action === "confirm_sent" && body.verificationId) {
    const { data: existing } = await supabase
      .from("vf_whatsapp_verifications")
      .select("id, status, expires_at")
      .eq("id", body.verificationId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!existing) {
      return NextResponse.json({ error: "Verification request not found." }, { status: 404 });
    }

    if (new Date(existing.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { error: "Verification code expired. Generate a new code." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      status: existing.status,
      message:
        existing.status === "verified"
          ? "WhatsApp number is already verified."
          : "Verification request is queued for review. Keep your WhatsApp message intact.",
    });
  }

  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  const { data: created, error } = await supabase
    .from("vf_whatsapp_verifications")
    .insert({
      user_id: user.id,
      whatsapp_number: cleanPhone,
      verification_code: code,
      status: "pending",
      expires_at: expiresAt,
    })
    .select("id, whatsapp_number, verification_code, status, expires_at, reviewed_at, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (cleanPhone !== profile.whatsapp_number) {
    await supabase
      .from("vf_profiles")
      .update({ whatsapp_number: cleanPhone })
      .eq("id", user.id);
  }

  return NextResponse.json({ latest: created });
}