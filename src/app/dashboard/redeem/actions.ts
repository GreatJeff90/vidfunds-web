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
      message:
        "Please fill in your bank name, account name, and account number.",
    };
  }

  const { error } = await supabase.rpc("request_vfp_redemption", {
    p_vfp_amount: vfpAmount,
    p_currency: currency,
    p_bank_name: bankName,
    p_account_name: accountName,
    p_account_number: accountNumber,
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