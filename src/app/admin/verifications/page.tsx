import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { canAccessSection, normalizeRole } from "@/lib/auth/roles";
import { approveCreatorVerificationAction } from "./actions";

export default async function AdminVerificationsPage() {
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

  if (!canAccessSection(normalizeRole(me?.role), "verifications")) {
    redirect("/admin");
  }

  const { data: profiles } = await supabase
    .from("vf_profiles")
    .select(
      "id, full_name, username, whatsapp_number, whatsapp_verified, social_verified, account_verified"
    )
    .eq("account_verified", false)
    .limit(50);

  const { data: socials } = await supabase
    .from("vf_social_accounts")
    .select("id, user_id, platform, handle, profile_url, status")
    .eq("status", "pending");

  const socialsByUser = new Map<string, typeof socials>();
  for (const s of socials ?? []) {
    const list = socialsByUser.get(s.user_id) ?? [];
    list.push(s);
    socialsByUser.set(s.user_id, list);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Account Verifications</h1>
      <p className="text-xs text-purple-200/80">
        Approve WhatsApp and at least one social platform so the creator clears the
        verification notice and unlocks tasks.
      </p>

      <div className="space-y-3">
        {(profiles ?? []).map((p) => {
          const userSocials = socialsByUser.get(p.id) ?? [];
          const primarySocial = userSocials[0];

          return (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-4"
            >
              <div className="space-y-1 text-xs">
                <p className="text-sm font-bold text-white">
                  {p.full_name || "Creator"}{" "}
                  <span className="text-purple-300">@{p.username || "user"}</span>
                </p>
                <p className="text-zinc-300">
                  WhatsApp: {p.whatsapp_number || "Not provided"} —{" "}
                  <span className={p.whatsapp_verified ? "text-emerald-300" : "text-amber-300"}>
                    {p.whatsapp_verified ? "Verified" : "Pending"}
                  </span>
                </p>
                <p className="text-zinc-300">
                  Social:{" "}
                  {primarySocial
                    ? `${primarySocial.platform} (${primarySocial.handle})`
                    : "None pending"}{" "}
                  —{" "}
                  <span className={p.social_verified ? "text-emerald-300" : "text-amber-300"}>
                    {p.social_verified ? "Verified" : "Pending"}
                  </span>
                </p>
              </div>

              <form
                action={async () => {
                  "use server";
                  await approveCreatorVerificationAction({
                    userId: p.id,
                    socialAccountId: primarySocial?.id ?? null,
                    approveWhatsapp: !p.whatsapp_verified,
                    approveSocial: !p.social_verified || Boolean(primarySocial),
                  });
                }}
              >
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-extrabold text-zinc-950 hover:bg-emerald-400"
                >
                  Approve Account
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}