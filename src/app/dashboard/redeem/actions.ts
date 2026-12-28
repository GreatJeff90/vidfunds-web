"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface RedeemPointsResult {
  ok: boolean;
  message?: string;
}

export async function requestRedemptionAction(input: {
  vfpAmount: number;
  currency: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
}): Promise<RedeemPointsResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Please sign in first." };
  }

  const vfpAmount = Number(input.vfpAmount);
  const currency = (input.currency || "NGN").trim().toUpperCase();
  const bankName = input.bankName.trim();
  const accountName = input.accountName.trim();
  const accountNumber = input.accountNumber.trim();

  if (!Number.isFinite(vfpAmount) || vfpAmount <= 0) {
    return { ok: false, message: "Select a valid VFP tier to redeem." };
  }

  if (!bankName || !accountName || !accountNumber) {
    return {
      ok: false,
      message: "Please fill in your bank name, account name, and account number.",
    };
  }

  const [{ data: balance }, { data: rateSetting }] = await Promise.all([
    supabase
      .from("vf_points_balances")
      .select("available_vfp")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("vf_platform_settings")
      .select("value_numeric")
      .eq("key", "vfp_to_ngn_rate")
      .maybeSingle(),
  ]);

  const availableVfp = Number(balance?.available_vfp ?? 0);
  if (vfpAmount > availableVfp) {
    return {
      ok: false,
      message: `Insufficient available balance (${availableVfp.toFixed(2)} VFP).`,
    };
  }

  const vfpToNgnRate = Number(rateSetting?.value_numeric ?? 50) || 50;
  const estimatedNgn = vfpAmount * vfpToNgnRate;

  const { error } = await supabase.from("vf_redemptions").insert({
    user_id: user.id,
    vfp_amount: vfpAmount,
    currency,
    ngn_reference_amount: estimatedNgn,
    payout_details: {
      bank_name: bankName,
      account_name: accountName,
      account_number: accountNumber,
    },
    status: "pending",
  });

  if (error) {
    return {
      ok: false,
      message: error.message || "Could not submit redemption request.",
    };
  }

  revalidatePath("/dashboard/redeem");
  revalidatePath("/dashboard/rewards");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: `Redemption request for ${vfpAmount.toFixed(2)} VFP submitted for review.`,
  };
}