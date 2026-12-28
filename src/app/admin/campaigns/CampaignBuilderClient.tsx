"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  Mic,
  Search,
  ShieldAlert,
  Square,
  Trash2,
  Upload,
  UserMinus,
  UserPlus,
  Video,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  createTargetedCampaignAction,
  runReservationExpirationCronAction,
} from "@/app/admin/campaign-actions";
import {
  durationToSeconds,
  evaluateAudiencePreview,
  PLATFORMS,
  type AudienceMode,
  type CombineRule,
  type CreatorRecord,
  type PlatformId,
  type TaskTypeId,
} from "@/lib/campaigns/targeting";

export interface ReservationHistoryRow {
  id: string;
  creatorName: string;
  memberId: string;
  campaignTitle: string;
  reservedAt: string;
  durationSeconds: number;
  expiresAt: string;
  submittedAt: string | null;
  expiredAt: string | null;
  status:
    | "available"
    | "reserved"
    | "submitted"
    | "expired"
    | "released"
    | "cancelled";
}

const PRESET_DURATIONS = [
  { label: "30 mins", seconds: 30 * 60 },
  { label: "1 hour", seconds: 60 * 60 },
  { label: "2 hours", seconds: 2 * 60 * 60 },
  { label: "3 hours", seconds: 3 * 60 * 60 },
  { label: "6 hours", seconds: 6 * 60 * 60 },
  { label: "12 hours", seconds: 12 * 60 * 60 },
  { label: "24 hours", seconds: 24 * 60 * 60 },
];

function toggleString(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function toggleNumber(list: number[], value: number): number[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

async function uploadInstructionBlob(
  blob: Blob,
  kind: "audio" | "video",
  ext: string
): Promise<string> {
  const supabase = createClient();
  const path = `${kind}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from("campaign-instructions")
    .upload(path, blob, {
      contentType: blob.type || (kind === "audio" ? "audio/webm" : "video/mp4"),
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload ${kind} instruction: ${error.message}`);
  }

  const { data } = supabase.storage
    .from("campaign-instructions")
    .getPublicUrl(path);

  return data.publicUrl;
}

function NestedLocationPicker({
  label,
  allCountries,
  locationCatalog,
  selectedCountries,
  selectedStates,
  onChangeCountries,
  onChangeStates,
}: {
  label: string;
  allCountries: string[];
  locationCatalog: Record<string, string[]>;
  selectedCountries: string[];
  selectedStates: string[];
  onChangeCountries: (countries: string[]) => void;
  onChangeStates: (states: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [expandedCountry, setExpandedCountry] = useState<string | null>(null);

  const allCountriesSelected =
    allCountries.length > 0 &&
    allCountries.every((c) => selectedCountries.includes(c));

  function handleToggleAllCountries() {
    if (allCountriesSelected) {
      onChangeCountries([]);
      onChangeStates([]);
    } else {
      onChangeCountries([...allCountries]);
    }
  }

  function handleToggleCountry(country: string) {
    setExpandedCountry((prev) => (prev === country ? null : country));
  }

  function handleToggleAllStates(country: string) {
    const statesInCountry = locationCatalog[country] ?? [];
    const allInCountrySelected =
      statesInCountry.length > 0 &&
      statesInCountry.every((s) => selectedStates.includes(s));

    if (allInCountrySelected) {
      const nextStates = selectedStates.filter(
        (s) => !statesInCountry.includes(s)
      );
      onChangeStates(nextStates);
      onChangeCountries(selectedCountries.filter((c) => c !== country));
    } else {
      const nextStates = Array.from(
        new Set([...selectedStates, ...statesInCountry])
      );
      onChangeStates(nextStates);
      if (!selectedCountries.includes(country)) {
        onChangeCountries([...selectedCountries, country]);
      }
    }
  }

  function handleToggleState(country: string, state: string) {
    const exists = selectedStates.includes(state);
    const nextStates = exists
      ? selectedStates.filter((s) => s !== state)
      : [...selectedStates, state];
    onChangeStates(nextStates);

    const statesInCountry = locationCatalog[country] ?? [];
    const hasAnySelectedInCountry = statesInCountry.some((s) =>
      nextStates.includes(s)
    );
    if (hasAnySelectedInCountry && !selectedCountries.includes(country)) {
      onChangeCountries([...selectedCountries, country]);
    } else if (!hasAnySelectedInCountry && selectedCountries.includes(country)) {
      onChangeCountries(selectedCountries.filter((c) => c !== country));
    }
  }

  const summaryText = allCountriesSelected
    ? "All Countries"
    : selectedStates.length > 0
      ? `${selectedCountries.length} countr${selectedCountries.length === 1 ? "y" : "ies"} • ${selectedStates.length} state${selectedStates.length === 1 ? "" : "s"}`
      : selectedCountries.length > 0
        ? `${selectedCountries.length} countr${selectedCountries.length === 1 ? "y" : "ies"} selected`
        : "Any (no restriction)";

  return (
    <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
      <p className="text-xs font-bold text-purple-300">{label}</p>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-left text-xs text-white transition hover:border-purple-500/50"
      >
        <span className="truncate">{summaryText}</span>
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-purple-300" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400" />
        )}
      </button>

      {open && (
        <div className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-zinc-800 bg-[#090214] p-2 text-xs">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 font-bold text-purple-200 hover:bg-zinc-900">
            <input
              type="checkbox"
              checked={allCountriesSelected}
              onChange={handleToggleAllCountries}
              className="accent-purple-500"
            />
            <span>All Countries</span>
          </label>

          <div className="my-1 border-t border-zinc-800/80" />

          {allCountries.map((country) => {
            const states = locationCatalog[country] ?? [];
            const selectedInCountryCount = states.filter((s) =>
              selectedStates.includes(s)
            ).length;
            const allInCountrySelected =
              states.length > 0 && selectedInCountryCount === states.length;
            const isExpanded = expandedCountry === country;

            return (
              <div key={country} className="rounded-lg bg-zinc-950/60">
                <button
                  type="button"
                  onClick={() => handleToggleCountry(country)}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left hover:bg-zinc-900"
                >
                  <span className="flex items-center gap-2 font-semibold text-white">
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 text-purple-300" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 text-zinc-500" />
                    )}
                    <span>{country}</span>
                  </span>
                  <span className="text-[10px] text-zinc-400">
                    {allInCountrySelected
                      ? "All States"
                      : selectedInCountryCount > 0
                        ? `${selectedInCountryCount} selected`
                        : `${states.length} states`}
                  </span>
                </button>

                {isExpanded && (
                  <div className="ml-5 space-y-1 border-l border-zinc-800 pb-2 pl-2 pt-1">
                    <label className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 font-bold text-fuchsia-300 hover:bg-zinc-900">
                      <input
                        type="checkbox"
                        checked={allInCountrySelected}
                        onChange={() => handleToggleAllStates(country)}
                        className="accent-fuchsia-500"
                      />
                      <span>All States</span>
                    </label>

                    {states.map((state) => (
                      <label
                        key={`${country}-${state}`}
                        className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-zinc-300 hover:bg-zinc-900"
                      >
                        <input
                          type="checkbox"
                          checked={selectedStates.includes(state)}
                          onChange={() => handleToggleState(country, state)}
                          className="accent-purple-500"
                        />
                        <span>{state}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function CampaignBuilderClient({
  creators,
  locationCatalog,
  reservationHistory,
}: {
  creators: CreatorRecord[];
  locationCatalog: Record<string, string[]>;
  reservationHistory: ReservationHistoryRow[];
}) {
  const allCountries = useMemo(
    () => Object.keys(locationCatalog).sort(),
    [locationCatalog]
  );

  // 1-5 Campaign basics (Reward Level removed)
  const [title, setTitle] = useState("");
  const [taskType, setTaskType] = useState<TaskTypeId>("topic");
  const [allowedPlatforms, setAllowedPlatforms] = useState<PlatformId[]>([
    "tiktok",
  ]);
  const [creatorLimit, setCreatorLimit] = useState(50);
  const [budgetVfp, setBudgetVfp] = useState(500);
  const [rewardVfp, setRewardVfp] = useState(10);
  const [description, setDescription] = useState("");

  // Audio instructions (record with mic OR upload audio file)
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioBlobRef = useRef<Blob | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);

  // Video instructions (open camera OR upload from gallery)
  const [showVideoOptions, setShowVideoOptions] = useState(false);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const videoRecorderRef = useRef<MediaRecorder | null>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const videoChunksRef = useRef<Blob[]>([]);
  const videoBlobRef = useRef<Blob | null>(null);
  const liveVideoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  // 6. Task reservation duration (no campaign closing date)
  const [useCustomDuration, setUseCustomDuration] = useState(false);
  const [presetSeconds, setPresetSeconds] = useState(2 * 3600);
  const [customValue, setCustomValue] = useState(4);
  const [customUnit, setCustomUnit] = useState<"minutes" | "hours" | "days">(
    "hours"
  );

  // 7-8. Audience targeting
  const [audienceMode, setAudienceMode] = useState<AudienceMode>("all_users");
  const [combineRule, setCombineRule] = useState<CombineRule>(
    "must_match_filters"
  );
  const [originCountries, setOriginCountries] = useState<string[]>([]);
  const [originStates, setOriginStates] = useState<string[]>([]);
  const [residenceCountries, setResidenceCountries] = useState<string[]>([]);
  const [residenceStates, setResidenceStates] = useState<string[]>([]);
  const [targetLevels, setTargetLevels] = useState<number[]>([]);
  const [includedUserIds, setIncludedUserIds] = useState<string[]>([]);
  const [excludedUserIds, setExcludedUserIds] = useState<string[]>([]);

  // Manual search & confirmation
  const [userSearch, setUserSearch] = useState("");
  const [confirmedPreview, setConfirmedPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      videoStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [audioUrl, videoUrl]);

  async function startAudioRecording() {
    setAudioError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        audioBlobRef.current = blob;
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      audioRecorderRef.current = recorder;
      setIsRecordingAudio(true);
    } catch {
      setAudioError("Microphone access denied or unavailable in this browser.");
    }
  }

  function stopAudioRecording() {
    audioRecorderRef.current?.stop();
    setIsRecordingAudio(false);
  }

  function handleAudioFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    audioBlobRef.current = file;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(URL.createObjectURL(file));
    setAudioError(null);
  }

  function clearAudioRecording() {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioBlobRef.current = null;
    setAudioUrl(null);
    setAudioError(null);
    if (audioFileInputRef.current) {
      audioFileInputRef.current.value = "";
    }
  }

  async function startCameraRecording() {
    setVideoError(null);
    setShowVideoOptions(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      videoStreamRef.current = stream;
      if (liveVideoPreviewRef.current) {
        liveVideoPreviewRef.current.srcObject = stream;
      }

      const recorder = new MediaRecorder(stream);
      videoChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) videoChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(videoChunksRef.current, { type: "video/webm" });
        videoBlobRef.current = blob;
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        setVideoUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        videoStreamRef.current = null;
      };

      recorder.start();
      videoRecorderRef.current = recorder;
      setIsRecordingVideo(true);
    } catch {
      setVideoError("Camera access denied or unavailable in this browser.");
    }
  }

  function stopCameraRecording() {
    videoRecorderRef.current?.stop();
    setIsRecordingVideo(false);
  }

  function handleGalleryVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    videoBlobRef.current = file;
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(URL.createObjectURL(file));
    setShowVideoOptions(false);
    setVideoError(null);
  }

  function clearVideoInstruction() {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    videoBlobRef.current = null;
    setVideoUrl(null);
    setVideoError(null);
    if (galleryInputRef.current) {
      galleryInputRef.current.value = "";
    }
  }

  const reservationDurationSeconds = useCustomDuration
    ? durationToSeconds(customValue, customUnit)
    : presetSeconds;

  const preview = useMemo(
    () =>
      evaluateAudiencePreview(creators, {
        audienceMode,
        combineRule,
        originCountries,
        originStates,
        residenceCountries,
        residenceStates,
        targetLevels,
        includedUserIds,
        excludedUserIds,
      }),
    [
      creators,
      audienceMode,
      combineRule,
      originCountries,
      originStates,
      residenceCountries,
      residenceStates,
      targetLevels,
      includedUserIds,
      excludedUserIds,
    ]
  );

  const filteredDirectory = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return creators.slice(0, 25);
    return creators.filter((c) =>
      [
        c.fullName,
        c.username,
        c.memberId,
        c.countryOfOrigin,
        c.stateOfOrigin,
        c.countryOfResidence,
        c.stateOfResidence,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [creators, userSearch]);

  async function handlePublish(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!confirmedPreview) {
      setFeedback({
        type: "err",
        text: "Confirm the audience preview before publishing.",
      });
      return;
    }

    setSubmitting(true);
    try {
      let audioInstructionUrl: string | null = null;
      let videoInstructionUrl: string | null = null;

      if (audioBlobRef.current) {
        const isUploadedAudio = audioBlobRef.current instanceof File;
        const ext = isUploadedAudio
          ? (audioBlobRef.current as File).name.split(".").pop() || "mp3"
          : "webm";
        audioInstructionUrl = await uploadInstructionBlob(
          audioBlobRef.current,
          "audio",
          ext
        );
      }

      if (videoBlobRef.current) {
        const isGalleryFile = videoBlobRef.current instanceof File;
        const ext = isGalleryFile
          ? (videoBlobRef.current as File).name.split(".").pop() || "mp4"
          : "webm";
        videoInstructionUrl = await uploadInstructionBlob(
          videoBlobRef.current,
          "video",
          ext
        );
      }

      const res = await createTargetedCampaignAction({
        title,
        taskType,
        allowedPlatforms,
        creatorLimit,
        budgetVfp,
        rewardVfp,
        rewardLevel: targetLevels[0] ?? 1,
        description,
        audioInstructionUrl,
        videoInstructionUrl,
        reservationDurationSeconds,
        // closesAt: null,
        audienceMode,
        combineRule: audienceMode === "combined" ? combineRule : null,
        originCountries,
        originStates,
        residenceCountries,
        residenceStates,
        targetLevels,
        includedUserIds,
        excludedUserIds,
      });

      setFeedback({
        type: res.ok ? "ok" : "err",
        text: res.message || (res.ok ? "Campaign published." : "Failed."),
      });
      if (res.ok) {
        setTitle("");
        setDescription("");
        clearAudioRecording();
        clearVideoInstruction();
        setConfirmedPreview(false);
      }
    } catch (err) {
      setFeedback({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "Failed to upload instruction media.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8 text-white">
      <form
        onSubmit={handlePublish}
        className="space-y-6 rounded-3xl border border-purple-500/25 bg-[#110524] p-6"
      >
        <h2 className="text-xl font-extrabold">
          Create Campaign &amp; Assign Audience
        </h2>

        {feedback && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
              feedback.type === "ok"
                ? "border-emerald-400/40 bg-emerald-950/35 text-emerald-200"
                : "border-rose-400/40 bg-rose-950/35 text-rose-200"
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

        {/* 1-5: Basics, Platforms, Budget & Slots */}
        <div className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Campaign title"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-4 py-2.5 text-sm"
          />
          <select
            value={taskType}
            onChange={(e) => setTaskType(e.target.value as TaskTypeId)}
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-4 py-2.5 text-sm"
          >
            <option value="topic">Create Original Video</option>
            <option value="reaction">Create Reaction Video</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((p) => {
            const active = allowedPlatforms.includes(p);
            return (
              <button
                key={p}
                type="button"
                onClick={() =>
                  setAllowedPlatforms((prev) =>
                    prev.includes(p)
                      ? prev.length > 1
                        ? prev.filter((item) => item !== p)
                        : prev
                      : [...prev, p]
                  )
                }
                className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold uppercase ${
                  active
                    ? "border-fuchsia-400 bg-fuchsia-600/30 text-white"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400"
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Creator Slots</span>
            <input
              type="number"
              min={1}
              value={creatorLimit}
              onChange={(e) => setCreatorLimit(Number(e.target.value))}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Budget (VFP)</span>
            <input
              type="number"
              min={0}
              value={budgetVfp}
              onChange={(e) => setBudgetVfp(Number(e.target.value))}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Reward (VFP)</span>
            <input
              type="number"
              min={1}
              value={rewardVfp}
              onChange={(e) => setRewardVfp(Number(e.target.value))}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white"
            />
          </label>
        </div>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Task instructions & requirements..."
          className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-4 py-2.5 text-sm"
        />

        {/* Audio & Video Instructions (Record or Upload Audio, Record or Upload Video) */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Audio Mic Record OR Upload Audio File */}
          <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-purple-300">
              Voice Instructions (Record or Upload Audio)
            </p>

            <input
              ref={audioFileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleAudioFileChange}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-2">
              {!isRecordingAudio ? (
                <>
                  <button
                    type="button"
                    onClick={startAudioRecording}
                    className="inline-flex items-center gap-2 rounded-xl border border-purple-400/50 bg-purple-600/25 px-3.5 py-2 text-xs font-bold text-white hover:bg-purple-600/40"
                  >
                    <Mic className="h-4 w-4 text-purple-200" />
                    <span>{audioUrl ? "Re-record Audio" : "Record Audio"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => audioFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-zinc-800"
                  >
                    <Upload className="h-4 w-4 text-purple-200" />
                    <span>
                      {audioUrl ? "Replace Audio File" : "Upload Audio File"}
                    </span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={stopAudioRecording}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-400 bg-rose-600/30 px-3.5 py-2 text-xs font-bold text-rose-100"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop Recording</span>
                </button>
              )}

              {audioUrl && !isRecordingAudio && (
                <button
                  type="button"
                  onClick={clearAudioRecording}
                  className="inline-flex items-center gap-1 rounded-xl border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-900"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>

            {audioError && (
              <p className="text-xs text-rose-300">{audioError}</p>
            )}

            {audioUrl && (
              <audio controls src={audioUrl} className="w-full pt-1" />
            )}
          </div>

          {/* Video Instructions (Open Camera OR Upload from Gallery) */}
          <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-purple-300">
              Video Instructions (Record or Upload)
            </p>

            <input
              ref={galleryInputRef}
              type="file"
              accept="video/*"
              onChange={handleGalleryVideoChange}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-2">
              {!isRecordingVideo ? (
                <button
                  type="button"
                  onClick={() => setShowVideoOptions((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl border border-fuchsia-400/50 bg-fuchsia-600/25 px-3.5 py-2 text-xs font-bold text-white hover:bg-fuchsia-600/40"
                >
                  <Video className="h-4 w-4 text-fuchsia-200" />
                  <span>
                    {videoUrl ? "Replace Video" : "Add Video Instruction"}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCameraRecording}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-400 bg-rose-600/30 px-3.5 py-2 text-xs font-bold text-rose-100"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop Camera</span>
                </button>
              )}

              {videoUrl && !isRecordingVideo && (
                <button
                  type="button"
                  onClick={clearVideoInstruction}
                  className="inline-flex items-center gap-1 rounded-xl border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-900"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>

            {showVideoOptions && !isRecordingVideo && (
              <div className="flex flex-wrap gap-2 rounded-xl border border-zinc-800 bg-[#090214] p-2.5">
                <button
                  type="button"
                  onClick={startCameraRecording}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-500"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Open Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-zinc-800"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload from Gallery</span>
                </button>
              </div>
            )}

            {videoError && (
              <p className="text-xs text-rose-300">{videoError}</p>
            )}

            {isRecordingVideo && (
              <video
                ref={liveVideoPreviewRef}
                autoPlay
                muted
                playsInline
                className="max-h-48 w-full rounded-xl border border-rose-500/40 bg-black"
              />
            )}

            {videoUrl && !isRecordingVideo && (
              <video
                controls
                src={videoUrl}
                className="max-h-48 w-full rounded-xl border border-zinc-800 bg-black"
              />
            )}
          </div>
        </div>

        {/* 6. Task Reservation Duration / Expiration Time */}
        <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300">
            <Clock className="h-4 w-4" />
            <span>Task Reservation Duration / Expiration Time</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESET_DURATIONS.map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => {
                  setUseCustomDuration(false);
                  setPresetSeconds(d.seconds);
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  !useCustomDuration && presetSeconds === d.seconds
                    ? "border-purple-400 bg-purple-600/30 text-white"
                    : "border-zinc-800 bg-zinc-900 text-zinc-400"
                }`}
              >
                {d.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setUseCustomDuration(true)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                useCustomDuration
                  ? "border-fuchsia-400 bg-fuchsia-600/30 text-white"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400"
              }`}
            >
              Custom
            </button>
          </div>

          {useCustomDuration && (
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                value={customValue}
                onChange={(e) => setCustomValue(Number(e.target.value))}
                className="w-28 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs"
              />
              <select
                value={customUnit}
                onChange={(e) =>
                  setCustomUnit(
                    e.target.value as "minutes" | "hours" | "days"
                  )
                }
                className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs"
              >
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
                <option value="days">Days</option>
              </select>
            </div>
          )}

          <p className="text-[11px] text-zinc-400">
            Campaign stays live until paused or all slots are filled. When a
            reserved task expires without submission, its slot reopens
            automatically.
          </p>
        </div>

        {/* 7. Who Should Receive This Campaign? */}
        <div className="space-y-4 rounded-2xl border border-purple-500/25 bg-[#090214] p-4">
          <h3 className="text-sm font-extrabold">
            Who Should Receive This Campaign?
          </h3>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["all_users", "All Users"],
                ["filters", "Target Users by Filters"],
                ["specific_users", "Select Specific Users"],
                ["combined", "Combine Filters & Selected Users"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setAudienceMode(mode)}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold ${
                  audienceMode === mode
                    ? "border-fuchsia-400 bg-fuchsia-950/60 text-white"
                    : "border-zinc-800 bg-zinc-950 text-zinc-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {audienceMode === "combined" && (
            <div className="flex flex-wrap gap-3 rounded-xl border border-amber-400/30 bg-amber-950/20 p-3 text-xs">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="combineRule"
                  checked={combineRule === "include_either"}
                  onChange={() => setCombineRule("include_either")}
                />
                <span>Rule 1: Include Either Group (OR)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="combineRule"
                  checked={combineRule === "must_match_filters"}
                  onChange={() => setCombineRule("must_match_filters")}
                />
                <span>Rule 2: Selected Users Must Also Match Filters (AND)</span>
              </label>
            </div>
          )}

          {/* Filters (Nested Origin & Residence dropdowns) */}
          {(audienceMode === "filters" || audienceMode === "combined") && (
            <div className="grid gap-4 md:grid-cols-2">
              <NestedLocationPicker
                label="Origin (Independent of Residence)"
                allCountries={allCountries}
                locationCatalog={locationCatalog}
                selectedCountries={originCountries}
                selectedStates={originStates}
                onChangeCountries={setOriginCountries}
                onChangeStates={setOriginStates}
              />

              <NestedLocationPicker
                label="Residence (Independent of Origin)"
                allCountries={allCountries}
                locationCatalog={locationCatalog}
                selectedCountries={residenceCountries}
                selectedStates={residenceStates}
                onChangeCountries={setResidenceCountries}
                onChangeStates={setResidenceStates}
              />

              <div className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950 p-3 md:col-span-2">
                <p className="text-xs font-bold text-purple-300">
                  Creator Levels (empty = all levels)
                </p>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        setTargetLevels((prev) => toggleNumber(prev, lvl))
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        targetLevels.includes(lvl)
                          ? "bg-purple-600 text-white"
                          : "bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      Level {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Manual User Selection */}
          {(audienceMode === "specific_users" ||
            audienceMode === "combined") && (
            <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-950 p-3">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, @username, Member ID, origin, residence..."
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="max-h-56 space-y-1.5 overflow-y-auto">
                {filteredDirectory.map((c) => {
                  const isSelected = includedUserIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-zinc-900/80 px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">
                          {c.fullName}
                        </span>{" "}
                        <span className="text-purple-300">@{c.username}</span>{" "}
                        <span className="font-mono text-zinc-400">
                          ({c.memberId})
                        </span>
                        <span className="ml-2 text-zinc-500">
                          Origin: {c.stateOfOrigin}, {c.countryOfOrigin} • Res:{" "}
                          {c.stateOfResidence}, {c.countryOfResidence} • Lv.
                          {c.level}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setIncludedUserIds((prev) => toggleString(prev, c.id))
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                          isSelected
                            ? "bg-rose-950 text-rose-200"
                            : "bg-emerald-500 text-zinc-950"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <UserMinus className="h-3 w-3" /> Remove
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-3 w-3" /> Select
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 9. Audience Preview Before Publishing */}
        <div className="space-y-3 rounded-2xl border border-fuchsia-500/30 bg-zinc-950 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-extrabold">
              <Eye className="h-4 w-4 text-fuchsia-300" />
              <span>
                Audience Preview — {preview.estimatedCount} Eligible Creators
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setIncludedUserIds(
                    preview.eligibleCreators.map((c) => c.id)
                  )
                }
                className="rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold"
              >
                Select All Matching
              </button>
              {excludedUserIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setExcludedUserIds([])}
                  className="rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold"
                >
                  Clear Exclusions ({excludedUserIds.length})
                </button>
              )}
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto rounded-xl border border-zinc-800">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-zinc-900 text-zinc-400">
                <tr>
                  <th className="px-3 py-2">Creator</th>
                  <th className="px-3 py-2">Member ID</th>
                  <th className="px-3 py-2">Origin</th>
                  <th className="px-3 py-2">Residence</th>
                  <th className="px-3 py-2">Level</th>
                  <th className="px-3 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {preview.eligibleCreators.map((c) => (
                  <tr key={c.id} className="border-t border-zinc-900">
                    <td className="px-3 py-2 font-semibold text-white">
                      {c.fullName}{" "}
                      <span className="text-purple-300">@{c.username}</span>
                    </td>
                    <td className="px-3 py-2 font-mono text-zinc-400">
                      {c.memberId}
                    </td>
                    <td className="px-3 py-2">
                      {c.stateOfOrigin}, {c.countryOfOrigin}
                    </td>
                    <td className="px-3 py-2">
                      {c.stateOfResidence}, {c.countryOfResidence}
                    </td>
                    <td className="px-3 py-2">Lv.{c.level}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExcludedUserIds((prev) =>
                            toggleString(prev, c.id)
                          )
                        }
                        className="text-rose-300 hover:underline"
                      >
                        Exclude
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-purple-100">
            <input
              type="checkbox"
              checked={confirmedPreview}
              onChange={(e) => setConfirmedPreview(e.target.checked)}
            />
            <span>
              I have reviewed the audience preview (mode: {audienceMode},{" "}
              {preview.estimatedCount} eligible, {preview.excludedCreators.length}{" "}
              excluded) and confirm publishing.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white hover:brightness-110 disabled:opacity-50"
        >
          {submitting ? "Publishing..." : "Publish Campaign"}
        </button>
      </form>

      {/* Task Expiration History */}
      <section className="space-y-3 rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-extrabold">
            <ShieldAlert className="h-4 w-4 text-amber-300" />
            <span>Task Reservation &amp; Expiration History</span>
          </div>
          <button
            type="button"
            onClick={() => runReservationExpirationCronAction()}
            className="rounded-xl border border-amber-400/40 bg-amber-950/40 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-900/50"
          >
            Run Expiration Sweep Now
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-400">
              <tr>
                <th className="py-2 pr-3">Creator</th>
                <th className="py-2 pr-3">Member ID</th>
                <th className="py-2 pr-3">Campaign</th>
                <th className="py-2 pr-3">Reserved</th>
                <th className="py-2 pr-3">Deadline</th>
                <th className="py-2 pr-3">Submitted / Expired</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {reservationHistory.map((r) => (
                <tr key={r.id} className="border-b border-zinc-900">
                  <td className="py-2.5 pr-3 font-semibold text-white">
                    {r.creatorName}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-zinc-400">
                    {r.memberId}
                  </td>
                  <td className="py-2.5 pr-3">{r.campaignTitle}</td>
                  <td className="py-2.5 pr-3">{r.reservedAt}</td>
                  <td className="py-2.5 pr-3">{r.expiresAt}</td>
                  <td className="py-2.5 pr-3">
                    {r.submittedAt
                      ? `Submitted ${r.submittedAt}`
                      : r.expiredAt
                        ? `Expired ${r.expiredAt}`
                        : "—"}
                  </td>
                  <td className="py-2.5 font-bold uppercase text-purple-200">
                    {r.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}