"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Pause,
  Play,
  PowerOff,
  Search,
  Trash2,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import {
  deleteCampaignAction,
  editCampaignAction,
  updateCampaignStatusAction,
  type CampaignStatus,
} from "@/app/admin/campaigns/actions";

export interface AdminCampaignRow {
  id: string;
  title: string;
  description: string;
  platform: string;
  rewardVfp: number;
  maxParticipants: number | null;
  status: CampaignStatus;
  targetCountry: string;
  targetState: string;
  assignedUserId: string;
  createdAt: string;
}

export default function AdminCampaignsClient({
  initialCampaigns,
}: {
  initialCampaigns: AdminCampaignRow[];
}) {
  const [campaigns, setCampaigns] =
    useState<AdminCampaignRow[]>(initialCampaigns);
  const [statusFilter, setStatusFilter] = useState<"all" | CampaignStatus>(
    "all"
  );
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminCampaignRow | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (!q) return true;
      return [c.title, c.platform, c.targetCountry, c.targetState, c.id]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [campaigns, statusFilter, search]);

  async function handleStatus(id: string, nextStatus: CampaignStatus) {
    setFeedback(null);
    setBusyId(id);
    try {
      const res = await updateCampaignStatusAction(id, nextStatus);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.message || "Update failed." });
        return;
      }
      setCampaigns((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: nextStatus } : c))
      );
      setFeedback({ type: "ok", text: res.message || "Status updated." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete campaign "${title}"? This cannot be undone.`)) {
      return;
    }
    setFeedback(null);
    setBusyId(id);
    try {
      const res = await deleteCampaignAction(id);
      if (!res.ok) {
        setFeedback({ type: "err", text: res.message || "Delete failed." });
        return;
      }
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      setFeedback({ type: "ok", text: res.message || "Campaign deleted." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveEdit() {
    if (!editing) return;
    setFeedback(null);
    setBusyId(editing.id);
    try {
      const res = await editCampaignAction({
        id: editing.id,
        title: editing.title,
        description: editing.description,
        rewardVfp: editing.rewardVfp,
        maxParticipants: editing.maxParticipants,
        targetCountry: editing.targetCountry,
        targetState: editing.targetState,
        assignedUserId: editing.assignedUserId.trim() || null,
      });

      if (!res.ok) {
        setFeedback({ type: "err", text: res.message || "Save failed." });
        return;
      }

      setCampaigns((prev) =>
        prev.map((c) => (c.id === editing.id ? editing : c))
      );
      setFeedback({ type: "ok", text: res.message || "Campaign saved." });
      setEditing(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">
            Manage Campaigns
          </h1>
          <p className="mt-1 text-xs text-purple-200/80">
            View campaign history, pause, resume, close, edit, reassign, or
            delete created campaigns.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/60" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, state, platform..."
            className="w-full rounded-xl border border-purple-500/30 bg-[#090214] py-2 pl-9 pr-3 text-xs text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(["all", "active", "paused", "closed"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
              statusFilter === tab
                ? "border-fuchsia-500/60 bg-fuchsia-600/25 text-white"
                : "border-purple-500/25 bg-[#110524] text-purple-200/75 hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-200"
              : "border-rose-700/60 bg-rose-950/50 text-rose-200"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Campaign List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-purple-500/25 bg-[#110524] p-6 text-sm text-zinc-400">
          No campaigns found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => {
            const busy = busyId === c.id;
            return (
              <div
                key={c.id}
                className="flex flex-col gap-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-sm font-bold text-white">
                      {c.title}
                    </h2>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${
                        c.status === "active"
                          ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-300"
                          : c.status === "paused"
                            ? "border-amber-600/60 bg-amber-950/50 text-amber-300"
                            : "border-zinc-700 bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-purple-200/75">
                    {c.platform || "All platforms"} • {c.rewardVfp} VFP
                    {c.targetCountry || c.targetState
                      ? ` • ${[c.targetState, c.targetCountry].filter(Boolean).join(", ")}`
                      : " • Global"}
                    {c.assignedUserId ? ` • Assigned: ${c.assignedUserId}` : ""}
                  </p>
                  <p className="text-[10px] text-zinc-500">
                    Created: {new Date(c.createdAt).toLocaleString()}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  {c.status === "active" ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatus(c.id, "paused")}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-600/50 bg-amber-950/40 px-3 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-900/40 disabled:opacity-50"
                    >
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatus(c.id, "active")}
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-600/50 bg-emerald-950/40 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-900/40 disabled:opacity-50"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Resume
                    </button>
                  )}

                  {c.status !== "closed" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatus(c.id, "closed")}
                      className="inline-flex items-center gap-1 rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-1.5 text-[11px] font-semibold text-purple-200 hover:border-purple-400 disabled:opacity-50"
                    >
                      <PowerOff className="h-3.5 w-3.5" />
                      Close
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setEditing({ ...c })}
                    className="inline-flex items-center gap-1 rounded-xl border border-fuchsia-500/40 bg-fuchsia-950/40 px-3 py-1.5 text-[11px] font-semibold text-fuchsia-200 hover:bg-fuchsia-900/40 disabled:opacity-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit / Reassign
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDelete(c.id, c.title)}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-700/60 bg-rose-950/40 px-3 py-1.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-900/50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit / Reassign Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg space-y-4 rounded-2xl border border-purple-500/30 bg-[#110524] p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Edit &amp; Reassign Campaign
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-purple-300 hover:bg-purple-950 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-purple-300/80">Title</label>
                <input
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-purple-300/80">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-purple-300/80">
                    Reward (VFP)
                  </label>
                  <input
                    type="number"
                    value={editing.rewardVfp}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        rewardVfp: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-purple-300/80">
                    Max Slots (optional)
                  </label>
                  <input
                    type="number"
                    value={editing.maxParticipants ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        maxParticipants: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-purple-300/80">
                    Target Country
                  </label>
                  <input
                    value={editing.targetCountry}
                    onChange={(e) =>
                      setEditing({ ...editing, targetCountry: e.target.value })
                    }
                    placeholder="e.g. Nigeria"
                    className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-purple-300/80">
                    Target State
                  </label>
                  <input
                    value={editing.targetState}
                    onChange={(e) =>
                      setEditing({ ...editing, targetState: e.target.value })
                    }
                    placeholder="e.g. Anambra"
                    className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-purple-300/80">
                  <UserCheck className="h-3.5 w-3.5 text-fuchsia-300" />
                  Reassign User ID (optional)
                </label>
                <input
                  value={editing.assignedUserId}
                  onChange={(e) =>
                    setEditing({ ...editing, assignedUserId: e.target.value })
                  }
                  placeholder="Paste creator user UUID to reassign"
                  className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 font-mono text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-purple-500/25 px-4 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-950"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === editing.id}
                onClick={handleSaveEdit}
                className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-4 py-2 text-xs font-bold text-white hover:from-purple-500 hover:to-fuchsia-500 disabled:opacity-50"
              >
                {busyId === editing.id ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}