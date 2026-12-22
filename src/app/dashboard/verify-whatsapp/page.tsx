import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import WhatsAppVerificationClient from "@/components/dashboard/WhatsAppVerificationClient";

export const instant = false;

export default async function VerifyWhatsappPage() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: profile }, { data: latest }] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("member_id, whatsapp_number, whatsapp_verified")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("vf_whatsapp_verifications")
      .select(
        "id, whatsapp_number, verification_code, status, expires_at, reviewed_at, reviewed_by, created_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return (
    <WhatsAppVerificationClient
      memberId={profile?.member_id ?? "PENDING-VF"}
      initialPhone={profile?.whatsapp_number ?? ""}
      initialVerified={Boolean(profile?.whatsapp_verified)}
      officialWhatsAppNumber={
        process.env.NEXT_PUBLIC_VIDFUNDS_WHATSAPP_NUMBER ?? ""
      }
      initialLatest={latest ?? null}
    />
  );
}