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

  const [{ data: socials }, { data: whatsappVerifications }] =
    await Promise.all([
      supabase
        .from("vf_social_accounts")
        .select(
          "id, user_id, platform, handle, profile_url, profile_screenshot_url, selfie_url, status, verified_at, updated_at, created_at"
        )
        .in("status", ["pending", "verified"])
        .order("updated_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false, nullsFirst: false })
        .limit(500),
      supabase
        .from("vf_whatsapp_verifications")
        .select(
          "id, user_id, whatsapp_number, verification_code, status, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(500),
    ]);

  const pendingOrVerifiedUserIds = Array.from(
    new Set([
      ...(socials ?? []).map((s) => s.user_id),
      ...(whatsappVerifications ?? [])
        .filter((w) => w.status === "pending")
        .map((w) => w.user_id),
    ])
  );

  const profileColumns =
    "id, member_id, full_name, username, whatsapp_number, whatsapp_verified, social_verified, account_verified, updated_at, created_at";

  const [{ data: unverifiedProfiles }, { data: actionProfiles }] =
    await Promise.all([
      supabase
        .from("vf_profiles")
        .select(profileColumns)
        .eq("account_verified", false)
        .order("updated_at", { ascending: false, nullsFirst: false })
        .limit(200),
      pendingOrVerifiedUserIds.length > 0
        ? supabase
            .from("vf_profiles")
            .select(profileColumns)
            .in("id", pendingOrVerifiedUserIds)
        : Promise.resolve({ data: [] }),
    ]);

  type ProfileRow = NonNullable<typeof unverifiedProfiles>[number];
  const profileMap = new Map<string, ProfileRow>();
  for (const p of [
    ...(unverifiedProfiles ?? []),
    ...(actionProfiles ?? []),
  ]) {
    profileMap.set(p.id, p);
  }
  const profiles = Array.from(profileMap.values());

  const socialsByUser = new Map<string, NonNullable<typeof socials>>();
  const latestSocialTsByUser = new Map<string, number>();

  for (const s of socials ?? []) {
    const list = socialsByUser.get(s.user_id) ?? [];
    list.push(s);
    socialsByUser.set(s.user_id, list);

    const ts = new Date(s.updated_at || s.created_at || 0).getTime();
    if (ts > (latestSocialTsByUser.get(s.user_id) ?? 0)) {
      latestSocialTsByUser.set(s.user_id, ts);
    }
  }

  const latestWhatsappByUser = new Map<
    string,
    NonNullable<typeof whatsappVerifications>[number]
  >();
  for (const w of whatsappVerifications ?? []) {
    if (!latestWhatsappByUser.has(w.user_id)) {
      latestWhatsappByUser.set(w.user_id, w);
    }
  }

  const filteredProfiles = profiles
    .filter((p) => {
      if (!query) return true;
      const latestWa = latestWhatsappByUser.get(p.id);
      const userSocialList = socialsByUser.get(p.id) ?? [];
      const hay = [
        p.id,
        p.member_id,
        p.full_name,
        p.username,
        p.whatsapp_number,
        latestWa?.whatsapp_number,
        latestWa?.verification_code,
        ...userSocialList.flatMap((s) => [s.platform, s.handle]),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(query);
    })
    .sort((a, b) => {
      const aWaTs = new Date(
        latestWhatsappByUser.get(a.id)?.created_at || 0
      ).getTime();
      const bWaTs = new Date(
        latestWhatsappByUser.get(b.id)?.created_at || 0
      ).getTime();

      const aLatest = Math.max(
        latestSocialTsByUser.get(a.id) ?? 0,
        aWaTs,
        new Date(a.updated_at || a.created_at || 0).getTime()
      );
      const bLatest = Math.max(
        latestSocialTsByUser.get(b.id) ?? 0,
        bWaTs,
        new Date(b.updated_at || b.created_at || 0).getTime()
      );

      return bLatest - aLatest;
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          Account Verifications
        </h1>
        <p className="mt-1 text-xs text-purple-200/80">
          Approve WhatsApp and each social media account separately. Search by
          @username, Member ID, User ID, WhatsApp number, or verification code.
        </p>
      </div>

      <AdminSearchBar
        initialValue={q}
        placeholder="Search @username, Member ID, User ID, WhatsApp, or code (VF-...)..."
      />

      {filteredProfiles.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No verifications match {query ? `"${q}"` : "your queue"}.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProfiles.map((p) => {
            const userSocials = socialsByUser.get(p.id) ?? [];
            const latestWa = latestWhatsappByUser.get(p.id);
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
                        @{String(p.username || "user").replace(/^@+/, "")}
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
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-white">
                        WhatsApp Verification
                      </p>
                      {latestWa?.verification_code && (
                        <span className="rounded-md border border-fuchsia-500/40 bg-fuchsia-950/50 px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider text-fuchsia-200">
                          {latestWa.verification_code}
                        </span>
                      )}
                    </div>
                    <p className="text-zinc-300">
                      {latestWa?.whatsapp_number ||
                        p.whatsapp_number ||
                        "Not provided"}{" "}
                      —{" "}
                      <span
                        className={
                          p.whatsapp_verified
                            ? "text-emerald-300"
                            : "text-amber-300"
                        }
                      >
                        {p.whatsapp_verified
                          ? "Verified"
                          : latestWa?.status || "Pending"}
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
                      No social accounts submitted yet.
                    </p>
                  ) : (
                    userSocials.map((social) => {
                      const isVerified = social.status === "verified";
                      const cleanHandle = String(social.handle || "").replace(
                        /^@+/,
                        ""
                      );

                      return (
                        <div
                          key={social.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-500/20 bg-[#090214] p-3.5 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-white">
                                <span className="uppercase text-fuchsia-300">
                                  {social.platform}
                                </span>{" "}
                                — @{cleanHandle}
                              </p>
                              <span
                                className={
                                  isVerified
                                    ? "rounded-md border border-emerald-500/40 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300"
                                    : "rounded-md border border-amber-500/40 bg-amber-950/50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300"
                                }
                              >
                                {isVerified ? "Approved / Verified" : "Pending"}
                              </span>
                            </div>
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

                          {isVerified ? (
                            <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-300">
                              {social.platform.toUpperCase()} Approved
                            </span>
                          ) : (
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
                          )}
                        </div>
                      );
                    })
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