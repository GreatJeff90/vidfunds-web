import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { canAccessSection, normalizeRole } from "@/lib/auth/roles";
import CampaignBuilderClient from "./CampaignBuilderClient";

export const instant = false;

export default async function AdminCampaignsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: me } = await supabase
    .from("vf_profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!canAccessSection(normalizeRole(me?.role), "campaigns")) {
    redirect("/admin");
  }

  // Load creators, locationCatalog, and reservationHistory here, then pass them in:
  return (
    <CampaignBuilderClient
      creators={[]}
      locationCatalog={{}}
      reservationHistory={[]}
    />
  );
}