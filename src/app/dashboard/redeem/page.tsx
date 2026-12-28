import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import RedeemPointsClient, {
  type RedemptionHistoryItem,
} from "@/components/redeem/RedeemPointsClient";

export const instant = false;

export default async function RedeemPointsPage() {
  await connection();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: balance }, { data: rateSetting }, { data: redemptions }] =
    await Promise.all([
      supabase
        .from("vf_points_balances")
        .select("available_vfp, pending_vfp")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("vf_platform_settings")
        .select("value_numeric")
        .eq("key", "vfp_to_ngn_rate")
        .maybeSingle(),
      supabase
        .from("vf_redemptions")
        .select("id, vfp_amount, currency, ngn_reference_amount, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(15),
    ]);

  const vfpToNgnRate = Number(rateSetting?.value_numeric ?? 50) || 50;

  const recentRedemptions: RedemptionHistoryItem[] = (redemptions ?? []).map(
    (r) => ({
      id: String(r.id),
      vfpAmount: Number(r.vfp_amount ?? 0),
      currency: r.currency || "NGN",
      ngnReferenceAmount: Number(r.ngn_reference_amount ?? 0),
      status: r.status || "pending",
      createdAt: r.created_at
        ? new Date(r.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          })
        : "—",
    })
  );

  return (
    <RedeemPointsClient
      availableVfp={Number(balance?.available_vfp ?? 0)}
      pendingVfp={Number(balance?.pending_vfp ?? 0)}
      vfpToNgnRate={vfpToNgnRate}
      recentRedemptions={recentRedemptions}
    />
  );
}