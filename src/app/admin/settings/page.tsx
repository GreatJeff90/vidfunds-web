import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizeRole } from "@/lib/auth/roles";
import { saveSystemSettingsAction } from "./actions";

export const instant = false;

export default async function AdminSettingsPage() {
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

  if (normalizeRole(me?.role) !== "super_admin") {
    redirect("/admin");
  }

  const { data: rows } = await supabase
    .from("vf_system_settings")
    .select("key, value");

  const map = new Map((rows ?? []).map((r) => [String(r.key), r.value]));

  const whatsappMode =
    map.get("whatsapp_verification_mode") === "automatic"
      ? "automatic"
      : "manual";
  const whatsappNumber = String(
    map.get("official_whatsapp_number") ?? "+234 000 000 0000"
  );
  const locationPolicy =
    map.get("location_change_policy") === "direct_edit"
      ? "direct_edit"
      : "approval_required";
  const vfpNgnRate = Number(map.get("vfp_ngn_rate") ?? 50);
  const maxActiveReservations = Number(
    map.get("max_active_reservations") ?? 5
  );
  const defaultVideoDeadlineMinutes = Number(
    map.get("default_video_deadline_minutes") ?? 120
  );
  const defaultEvidenceDeadlineMinutes = Number(
    map.get("default_evidence_deadline_minutes") ?? 60
  );
  const allowNewRegistrations = map.get("allow_new_registrations") !== false;
  const allowWithdrawals = map.get("allow_withdrawals") !== false;
  const maintenanceMode = map.get("maintenance_mode") === true;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white">
          System &amp; Security Settings
        </h1>
        <p className="text-xs text-purple-200/80">
          Global operational controls for VidFunds. Every change is recorded in
          Audit Logs.
        </p>
      </div>

      <form
        action={saveSystemSettingsAction}
        className="space-y-6 rounded-3xl border border-purple-500/25 bg-[#110524] p-6"
      >
        {/* Verification & Location */}
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
            Verification &amp; Location Policy
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="space-y-1 text-xs text-purple-200/80">
              <span>WhatsApp Verification Mode</span>
              <select
                name="whatsappVerificationMode"
                defaultValue={whatsappMode}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              >
                <option value="manual">Manual Staff Review</option>
                <option value="automatic">Automatic Verification</option>
              </select>
            </label>

            <label className="space-y-1 text-xs text-purple-200/80">
              <span>Official WhatsApp Business Number</span>
              <input
                type="text"
                name="officialWhatsappNumber"
                defaultValue={whatsappNumber}
                placeholder="+234..."
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              />
            </label>

            <label className="space-y-1 text-xs text-purple-200/80">
              <span>Origin / Residence Edit Policy</span>
              <select
                name="locationChangePolicy"
                defaultValue={locationPolicy}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              >
                <option value="approval_required">
                  Approval Required (Default)
                </option>
                <option value="direct_edit">Allow Direct Edit</option>
              </select>
            </label>
          </div>
        </section>

        {/* Task & Reward Defaults */}
        <section className="space-y-3 border-t border-purple-500/15 pt-5">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
            Tasks &amp; VFP Defaults
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1 text-xs text-purple-200/80">
              <span>1 VFP Value (₦)</span>
              <input
                type="number"
                name="vfpNgnRate"
                min={1}
                step="1"
                defaultValue={vfpNgnRate}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              />
            </label>

            <label className="space-y-1 text-xs text-purple-200/80">
              <span>Max Active Reservations</span>
              <input
                type="number"
                name="maxActiveReservations"
                min={1}
                max={20}
                defaultValue={maxActiveReservations}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              />
            </label>

            <label className="space-y-1 text-xs text-purple-200/80">
              <span>Video Deadline (Mins)</span>
              <input
                type="number"
                name="defaultVideoDeadlineMinutes"
                min={15}
                defaultValue={defaultVideoDeadlineMinutes}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              />
            </label>

            <label className="space-y-1 text-xs text-purple-200/80">
              <span>Evidence Deadline (Mins)</span>
              <input
                type="number"
                name="defaultEvidenceDeadlineMinutes"
                min={15}
                defaultValue={defaultEvidenceDeadlineMinutes}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              />
            </label>
          </div>
        </section>

        {/* Platform Switches */}
        <section className="space-y-3 border-t border-purple-500/15 pt-5">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-purple-300">
            Platform Controls
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="space-y-1 text-xs text-purple-200/80">
              <span>New Creator Registrations</span>
              <select
                name="allowNewRegistrations"
                defaultValue={allowNewRegistrations ? "true" : "false"}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              >
                <option value="true">Enabled</option>
                <option value="false">Paused</option>
              </select>
            </label>

            <label className="space-y-1 text-xs text-purple-200/80">
              <span>Anytime Withdrawals</span>
              <select
                name="allowWithdrawals"
                defaultValue={allowWithdrawals ? "true" : "false"}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              >
                <option value="true">Enabled</option>
                <option value="false">Paused</option>
              </select>
            </label>

            <label className="space-y-1 text-xs text-purple-200/80">
              <span>Maintenance Mode</span>
              <select
                name="maintenanceMode"
                defaultValue={maintenanceMode ? "true" : "false"}
                className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2.5 text-xs text-white"
              >
                <option value="false">Off (Live)</option>
                <option value="true">On (Maintenance)</option>
              </select>
            </label>
          </div>
        </section>

        <div className="border-t border-purple-500/15 pt-4">
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-6 py-2.5 text-xs font-extrabold text-white hover:brightness-110"
          >
            Save System Settings
          </button>
        </div>
      </form>
    </div>
  );
}