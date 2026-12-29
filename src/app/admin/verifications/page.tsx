import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  canAccessSectionWithCustomRole,
  loadUserCustomRole,
  normalizeRole,
  normalizeRoles,
} from "@/lib/auth/roles";
import AdminSearchBar from "@/components/admin/AdminSearchBar";
import { approveCreatorVerificationAction } from "./actions";

export const instant = false;

export default async function AdminVerificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().toLowerCase();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: me }, customRole] = await Promise.all([
    supabase
      .from("vf_profiles")
      .select("role, roles")
      .eq("id", user.id)
      .maybeSingle(),
    loadUserCustomRole(supabase, user.id),
  ]);

  const meRole = normalizeRole(me?.role);
  const meRoles = normalizeRoles(me?.roles, me?.role);
  if (
    !canAccessSectionWithCustomRole(meRole, "verifications", customRole, meRoles)
  ) {
    redirect("/admin");
  }

  const { data: profiles } = await supabase
    .from("vf_profiles")
    .select(
      "id, member_id, full_name, username, whatsapp_number, whatsapp_verified, social_verified, account_verified"
    )
    .eq("account_verified", false)
    .limit(200);

  const { data: socials } = await supabase
    .from("vf_social_accounts")
    .select(
      "id, user_id, platform, handle, profile_url, profile_screenshot_url, selfie_url, status"
    )
    .eq("status", "pending");

  const socialsByUser = new Map<string, NonNullable<typeof socials>>();
  for (const s of socials ?? []) {
    const list = socialsByUser.get(s.user_id) ?? [];
    list.push(s);
    socialsByUser.set(s.user_id, list);
  }

  const filteredProfiles = (profiles ?? []).filter((p) => {
    if (!query) return true;
    const hay = [
      p.id,
      p.member_id,
      p.full_name,
      p.username,
      p.whatsapp_number,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(query);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Account Verifications
        </h1>
        <p className="mt-1 text-xs text-purple-200/80">
          Approve WhatsApp and each social media account separately. Search by
          @username, Member ID, or User ID to jump straight to a creator.
        </p>
      </div>

      <AdminSearchBar
        initialValue={q}
        placeholder="Search @username, Member ID, User ID, name, or WhatsApp..."
      />

      {filteredProfiles.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No pending verifications match {query ? `"${q}"` : "your queue"}.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProfiles.map((p) => {
            const userSocials = socialsByUser.get(p.id) ?? [];
            const displayMemberId =
              p.member_id ||
              `VF-${String(p.id).replace(/-/g, "").slice(0, 8).toUpperCase()}`;

            return (
              <div
                key={p.id}
                className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#110524] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-500/15 pb-3 text-xs">
                  <div>
                    <p className="text-sm font-bold text-white">
                      {p.full_name || "Creator"}{" "}
                      <span className="text-purple-300">
                        @{p.username || "user"}
                      </span>{" "}
                      <span className="font-mono text-zinc-400">
                        ({displayMemberId})
                      </span>
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500">
                      ID: {p.id}
                    </p>
                  </div>
                </div>

                {/* Section A: WhatsApp Verification */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-500/20 bg-[#090214] p-3.5 text-xs">
                  <div>
                    <p className="font-semibold text-white">
                      WhatsApp Verification
                    </p>
                    <p className="text-zinc-300">
                      {p.whatsapp_number || "Not provided"} —{" "}
                      <span
                        className={
                          p.whatsapp_verified
                            ? "text-emerald-300"
                            : "text-amber-300"
                        }
                      >
                        {p.whatsapp_verified ? "Verified" : "Pending"}
                      </span>
                    </p>
                  </div>

                  {!p.whatsapp_verified && (
                    <form
                      action={async () => {
                        "use server";
                        await approveCreatorVerificationAction({
                          userId: p.id,
                          socialAccountId: null,
                          approveWhatsapp: true,
                          approveSocial: false,
                        });
                      }}
                    >
                      <button
                        type="submit"
                        className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-extrabold text-zinc-950 hover:bg-emerald-400"
                      >
                        Approve WhatsApp Only
                      </button>
                    </form>
                  )}
                </div>

                {/* Section B: Social Media Accounts (Individual) */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-white">
                    Social Media Verification
                  </p>

                  {userSocials.length === 0 ? (
                    <p className="rounded-xl border border-purple-500/15 bg-[#090214] p-3 text-xs text-zinc-400">
                      No pending social accounts submitted yet.
                    </p>
                  ) : (
                    userSocials.map((social) => (
                      <div
                        key={social.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-500/20 bg-[#090214] p-3.5 text-xs"
                      >
                        <div className="space-y-1">
                          <p className="font-semibold text-white">
                            <span className="uppercase text-fuchsia-300">
                              {social.platform}
                            </span>{" "}
                            — @{social.handle}
                          </p>
                          <div className="flex flex-wrap gap-3 text-[11px]">
                            {social.profile_url && (
                              <a
                                href={social.profile_url}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold text-fuchsia-300 underline hover:text-fuchsia-200"
                              >
                                Open Profile Link ↗
                              </a>
                            )}
                            {social.profile_screenshot_url && (
                              <a
                                href={social.profile_screenshot_url}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold text-purple-300 underline hover:text-purple-200"
                              >
                                View Profile Screenshot ↗
                              </a>
                            )}
                            {social.selfie_url && (
                              <a
                                href={social.selfie_url}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold text-emerald-300 underline hover:text-emerald-200"
                              >
                                View Selfie ↗
                              </a>
                            )}
                          </div>
                        </div>

                        <form
                          action={async () => {
                            "use server";
                            await approveCreatorVerificationAction({
                              userId: p.id,
                              socialAccountId: social.id,
                              approveWhatsapp: false,
                              approveSocial: true,
                            });
                          }}
                        >
                          <button
                            type="submit"
                            className="rounded-xl bg-fuchsia-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-fuchsia-500"
                          >
                            Approve {social.platform.toUpperCase()}
                          </button>
                        </form>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}