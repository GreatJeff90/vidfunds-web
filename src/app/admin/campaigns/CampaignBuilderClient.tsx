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

type GenderTargetMode = "both" | "male" | "female";

const PRESET_DURATIONS = [
  { label: "30 mins", seconds: 30 * 60 },
  { label: "1 hour", seconds: 60 * 60 },
  { label: "2 hours", seconds: 2 * 60 * 60 },
  { label: "3 hours", seconds: 3 * 60 * 60 },
  { label: "6 hours", seconds: 6 * 60 * 60 },
  { label: "12 hours", seconds: 12 * 60 * 60 },
  { label: "24 hours", seconds: 24 * 60 * 60 },
];

const FALLBACK_LOCATION_CATALOG: Record<string, string[]> = {
  Nigeria: [
    "Abia",
    "Adamawa",
    "Akwa Ibom",
    "Anambra",
    "Bauchi",
    "Bayelsa",
    "Benue",
    "Borno",
    "Cross River",
    "Delta",
    "Ebonyi",
    "Edo",
    "Ekiti",
    "Enugu",
    "FCT",
    "Gombe",
    "Imo",
    "Jigawa",
    "Kaduna",
    "Kano",
    "Katsina",
    "Kebbi",
    "Kogi",
    "Kwara",
    "Lagos",
    "Nasarawa",
    "Niger",
    "Ogun",
    "Ondo",
    "Osun",
    "Oyo",
    "Plateau",
    "Rivers",
    "Sokoto",
    "Taraba",
    "Yobe",
    "Zamfara",
  ],
  Ghana: ["Greater Accra", "Ashanti", "Northern", "Western", "Central"],
  Kenya: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret"],
  "South Africa": ["Gauteng", "Western Cape", "KwaZulu-Natal", "Eastern Cape"],
  "United Kingdom": ["England", "Scotland", "Wales", "Northern Ireland"],
  "United States": ["California", "Texas", "New York", "Florida", "Illinois"],
};

const COUNTRY_ZONES: Record<string, string> = {
  Nigeria: "West Africa",
  Ghana: "West Africa",
  Kenya: "East Africa",
  "South Africa": "Southern Africa",
  "United Kingdom": "Europe",
  "United States": "North America",
};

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
  const [open, setOpen] = useState(true);
  const [zoneFilter, setZoneFilter] = useState<string>("ALL");
  const [expandedCountry, setExpandedCountry] = useState<string | null>(
    allCountries[0] ?? null
  );

  const zones = useMemo(() => {
    const set = new Set<string>();
    for (const c of allCountries) {
      set.add(COUNTRY_ZONES[c] ?? "Global");
    }
    return ["ALL", ...Array.from(set).sort()];
  }, [allCountries]);

  const visibleCountries = useMemo(() => {
    if (zoneFilter === "ALL") return allCountries;
    return allCountries.filter(
      (c) => (COUNTRY_ZONES[c] ?? "Global") === zoneFilter
    );
  }, [allCountries, zoneFilter]);

  const allCountriesSelected =
    allCountries.length > 0 &&
    allCountries.every((c) => selectedCountries.includes(c));

  const allStatesInVisibleCountries = useMemo(() => {
    const list: string[] = [];
    for (const c of visibleCountries) {
      for (const s of locationCatalog[c] ?? []) {
        list.push(s);
      }
    }
    return Array.from(new Set(list));
  }, [visibleCountries, locationCatalog]);

  const allVisibleStatesSelected =
    allStatesInVisibleCountries.length > 0 &&
    allStatesInVisibleCountries.every((s) => selectedStates.includes(s));

  function handleToggleAllZonesAndCountries() {
    if (allCountriesSelected) {
      onChangeCountries([]);
      onChangeStates([]);
    } else {
      onChangeCountries([...allCountries]);
    }
  }

  function handleToggleZoneCountries() {
    const zoneAllSelected =
      visibleCountries.length > 0 &&
      visibleCountries.every((c) => selectedCountries.includes(c));

    if (zoneAllSelected) {
      const nextCountries = selectedCountries.filter(
        (c) => !visibleCountries.includes(c)
      );
      const zoneStates = new Set(allStatesInVisibleCountries);
      const nextStates = selectedStates.filter((s) => !zoneStates.has(s));
      onChangeCountries(nextCountries);
      onChangeStates(nextStates);
    } else {
      onChangeCountries(
        Array.from(new Set([...selectedCountries, ...visibleCountries]))
      );
    }
  }

  function handleToggleAllStates() {
    if (allVisibleStatesSelected) {
      const visibleSet = new Set(allStatesInVisibleCountries);
      onChangeStates(selectedStates.filter((s) => !visibleSet.has(s)));
    } else {
      onChangeStates(
        Array.from(new Set([...selectedStates, ...allStatesInVisibleCountries]))
      );
      onChangeCountries(
        Array.from(new Set([...selectedCountries, ...visibleCountries]))
      );
    }
  }

  function handleToggleAllStatesForCountry(country: string) {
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
      onChangeStates(
        Array.from(new Set([...selectedStates, ...statesInCountry]))
      );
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
    ? "All Countries & Zones"
    : selectedStates.length > 0
      ? `${selectedCountries.length} countries • ${selectedStates.length} states`
      : selectedCountries.length > 0
        ? `${selectedCountries.length} countries selected`
        : "All Zones / No restriction";

  return (
    <div className="space-y-2.5 rounded-xl border border-purple-500/25 bg-[#090214] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-purple-100">{label}</p>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-1 text-[11px] text-purple-300/80 hover:text-white"
        >
          <span>{open ? "Collapse" : "Expand"}</span>
          {open ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Zone selector */}
      <div className="flex flex-wrap gap-1.5">
        {zones.map((z) => (
          <button
            key={z}
            type="button"
            onClick={() => setZoneFilter(z)}
            className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
              zoneFilter === z
                ? "border-fuchsia-500/60 bg-fuchsia-950/50 font-medium text-white"
                : "border-purple-500/20 bg-[#110524] text-purple-200/75 hover:border-purple-500/40 hover:text-white"
            }`}
          >
            {z === "ALL" ? "All Zones" : z}
          </button>
        ))}
      </div>

      {/* Quick All Country / All State actions */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={handleToggleAllZonesAndCountries}
          className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
            allCountriesSelected
              ? "border-fuchsia-500/60 bg-fuchsia-950/50 text-white"
              : "border-purple-500/20 bg-[#110524] text-purple-200 hover:border-purple-500/40"
          }`}
        >
          {allCountriesSelected ? "Clear All Countries" : "All Countries"}
        </button>

        {zoneFilter !== "ALL" && (
          <button
            type="button"
            onClick={handleToggleZoneCountries}
            className="rounded-md border border-purple-500/20 bg-[#110524] px-2.5 py-1 text-[11px] text-purple-200 hover:border-purple-500/40"
          >
            All {zoneFilter} Countries
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleAllStates}
          className={`rounded-md border px-2.5 py-1 text-[11px] transition ${
            allVisibleStatesSelected
              ? "border-fuchsia-500/60 bg-fuchsia-950/50 text-white"
              : "border-purple-500/20 bg-[#110524] text-purple-200 hover:border-purple-500/40"
          }`}
        >
          {allVisibleStatesSelected ? "Clear All States" : "All States"}
        </button>
      </div>

      <p className="text-[11px] text-purple-300/70">{summaryText}</p>

      {open && (
        <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-purple-500/20 bg-[#090214] p-2 text-xs">
          {visibleCountries.map((country) => {
            const states = locationCatalog[country] ?? [];
            const selectedInCountryCount = states.filter((s) =>
              selectedStates.includes(s)
            ).length;
            const allInCountrySelected =
              states.length > 0 && selectedInCountryCount === states.length;
            const countryChecked =
              selectedCountries.includes(country) || allInCountrySelected;
            const isExpanded = expandedCountry === country;

            return (
              <div
                key={country}
                className="rounded-lg border border-purple-500/15 bg-[#110524]/60"
              >
                <div className="flex items-center justify-between px-2 py-1.5 hover:bg-purple-950/50">
                  <label className="flex cursor-pointer items-center gap-2 font-medium text-white">
                    <input
                      type="checkbox"
                      checked={countryChecked}
                      onChange={() => {
                        if (countryChecked) {
                          onChangeCountries(
                            selectedCountries.filter((c) => c !== country)
                          );
                          const stateSet = new Set(states);
                          onChangeStates(
                            selectedStates.filter((s) => !stateSet.has(s))
                          );
                        } else {
                          onChangeCountries(
                            Array.from(new Set([...selectedCountries, country]))
                          );
                        }
                      }}
                      className="accent-fuchsia-500"
                    />
                    <span>{country}</span>
                    <span className="text-[10px] text-purple-300/60">
                      {COUNTRY_ZONES[country] ?? "Global"}
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCountry((prev) =>
                        prev === country ? null : country
                      )
                    }
                    className="flex items-center gap-1.5 text-[10px] text-purple-300/80 hover:text-white"
                  >
                    <span>
                      {allInCountrySelected
                        ? "All States"
                        : selectedInCountryCount > 0
                          ? `${selectedInCountryCount}/${states.length}`
                          : `${states.length} states`}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="ml-4 space-y-1 border-l border-purple-500/25 pb-2 pl-2.5 pt-1">
                    <label className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 font-medium text-purple-100 hover:bg-purple-950/50">
                      <input
                        type="checkbox"
                        checked={allInCountrySelected}
                        onChange={() => handleToggleAllStatesForCountry(country)}
                        className="accent-fuchsia-500"
                      />
                      <span>All States in {country}</span>
                    </label>

                    <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                      {states.map((state) => (
                        <label
                          key={`${country}-${state}`}
                          className="flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-1 text-purple-200/85 hover:bg-purple-950/50"
                        >
                          <input
                            type="checkbox"
                            checked={selectedStates.includes(state)}
                            onChange={() => handleToggleState(country, state)}
                            className="accent-fuchsia-500"
                          />
                          <span className="truncate">{state}</span>
                        </label>
                      ))}
                    </div>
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
  const effectiveCatalog = useMemo(() => {
    const keys = Object.keys(locationCatalog ?? {});
    return keys.length > 0 ? locationCatalog : FALLBACK_LOCATION_CATALOG;
  }, [locationCatalog]);

  const allCountries = useMemo(
    () => Object.keys(effectiveCatalog).sort(),
    [effectiveCatalog]
  );

  // Campaign basics
  const [title, setTitle] = useState("");
  const [taskType, setTaskType] = useState<TaskTypeId>("topic");
  const [allowedPlatforms, setAllowedPlatforms] = useState<PlatformId[]>([
    "tiktok",
  ]);
  const [creatorLimit, setCreatorLimit] = useState(50);
  const [budgetVfp, setBudgetVfp] = useState(500);
  const [rewardVfp, setRewardVfp] = useState(10);
  const [description, setDescription] = useState("");

  // Audio instructions
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioBlobRef = useRef<Blob | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement | null>(null);

  // Video instructions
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

  // Task reservation duration
  const [useCustomDuration, setUseCustomDuration] = useState(false);
  const [presetSeconds, setPresetSeconds] = useState(2 * 3600);
  const [customValue, setCustomValue] = useState(4);
  const [customUnit, setCustomUnit] = useState<"minutes" | "hours" | "days">(
    "hours"
  );

  // Audience targeting
  const [audienceMode, setAudienceMode] = useState<AudienceMode>("filters");
  const [combineRule, setCombineRule] = useState<CombineRule>(
    "must_match_filters"
  );
  const [originCountries, setOriginCountries] = useState<string[]>([]);
  const [originStates, setOriginStates] = useState<string[]>([]);
  const [residenceCountries, setResidenceCountries] = useState<string[]>([]);
  const [residenceStates, setResidenceStates] = useState<string[]>([]);
  const [targetLevels, setTargetLevels] = useState<number[]>([]);
  const [genderTarget, setGenderTarget] = useState<GenderTargetMode>("both");
  const [includedUserIds, setIncludedUserIds] = useState<string[]>([]);
  const [excludedUserIds, setExcludedUserIds] = useState<string[]>([]);

  const targetGenders = useMemo<string[]>(() => {
    if (genderTarget === "male") return ["male"];
    if (genderTarget === "female") return ["female"];
    return [];
  }, [genderTarget]);

  // Manual user search & confirmation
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
        targetGenders,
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
      targetGenders,
      includedUserIds,
      excludedUserIds,
    ]
  );

  const filteredDirectory = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return creators.slice(0, 30);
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
        audienceMode,
        combineRule: audienceMode === "combined" ? combineRule : null,
        originCountries,
        originStates,
        residenceCountries,
        residenceStates,
        targetLevels,
        targetGenders,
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
        setGenderTarget("both");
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
    <div className="space-y-6 text-purple-50">
      <form
        onSubmit={handlePublish}
        className="space-y-6 rounded-2xl border border-purple-500/25 bg-[#110524] p-6"
      >
        <div>
          <h2 className="text-lg font-bold text-white">
            Create Campaign &amp; Assign Audience
          </h2>
          <p className="text-xs text-purple-200/80">
            Configure task instructions, reservation duration, and
            zone/country/state, gender, or user targeting.
          </p>
        </div>

        {feedback && (
          <div
            role="status"
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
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

        {/* Basics */}
        <div className="grid gap-3 md:grid-cols-2">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Campaign title"
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none"
          />
          <select
            value={taskType}
            onChange={(e) => setTaskType(e.target.value as TaskTypeId)}
            className="rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white focus:border-fuchsia-500/60 focus:outline-none"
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
                className={`rounded-lg border px-3 py-1.5 text-xs uppercase transition ${
                  active
                    ? "border-fuchsia-500/70 bg-fuchsia-950/50 font-semibold text-white"
                    : "border-purple-500/20 bg-[#090214] text-purple-200/75 hover:border-purple-500/40 hover:text-white"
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
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white focus:border-fuchsia-500/60 focus:outline-none"
            />
          </label>
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Budget (VFP)</span>
            <input
              type="number"
              min={0}
              value={budgetVfp}
              onChange={(e) => setBudgetVfp(Number(e.target.value))}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white focus:border-fuchsia-500/60 focus:outline-none"
            />
          </label>
          <label className="space-y-1 text-xs text-purple-200/80">
            <span>Reward (VFP)</span>
            <input
              type="number"
              min={1}
              value={rewardVfp}
              onChange={(e) => setRewardVfp(Number(e.target.value))}
              className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3 py-2 text-sm text-white focus:border-fuchsia-500/60 focus:outline-none"
            />
          </label>
        </div>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Task instructions & requirements..."
          className="w-full rounded-xl border border-purple-500/30 bg-[#090214] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none"
        />

        {/* Audio & Video Instructions */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-purple-500/25 bg-[#090214] p-4">
            <p className="text-xs font-semibold text-purple-100">
              Voice Instructions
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/35 bg-purple-950/60 px-3 py-1.5 text-xs text-purple-100 hover:bg-purple-900/60"
                  >
                    <Mic className="h-3.5 w-3.5 text-fuchsia-300" />
                    <span>{audioUrl ? "Re-record" : "Record Audio"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => audioFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/25 bg-[#110524] px-3 py-1.5 text-xs text-purple-200 hover:border-purple-500/50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload File</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={stopAudioRecording}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-700/70 bg-rose-950/60 px-3 py-1.5 text-xs text-rose-200"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop Recording</span>
                </button>
              )}
              {audioUrl && !isRecordingAudio && (
                <button
                  type="button"
                  onClick={clearAudioRecording}
                  className="inline-flex items-center gap-1 rounded-lg border border-purple-500/20 px-2.5 py-1.5 text-xs text-purple-300 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
            {audioError && <p className="text-xs text-rose-300">{audioError}</p>}
            {audioUrl && <audio controls src={audioUrl} className="w-full" />}
          </div>

          <div className="space-y-3 rounded-xl border border-purple-500/25 bg-[#090214] p-4">
            <p className="text-xs font-semibold text-purple-100">
              Video Instructions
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/35 bg-purple-950/60 px-3 py-1.5 text-xs text-purple-100 hover:bg-purple-900/60"
                >
                  <Video className="h-3.5 w-3.5 text-fuchsia-300" />
                  <span>{videoUrl ? "Replace Video" : "Add Video"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCameraRecording}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-700/70 bg-rose-950/60 px-3 py-1.5 text-xs text-rose-200"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop Camera</span>
                </button>
              )}
              {videoUrl && !isRecordingVideo && (
                <button
                  type="button"
                  onClick={clearVideoInstruction}
                  className="inline-flex items-center gap-1 rounded-lg border border-purple-500/20 px-2.5 py-1.5 text-xs text-purple-300 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
            {showVideoOptions && !isRecordingVideo && (
              <div className="flex flex-wrap gap-2 rounded-lg border border-purple-500/25 bg-[#110524] p-2">
                <button
                  type="button"
                  onClick={startCameraRecording}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-fuchsia-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-fuchsia-500"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Open Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/30 bg-[#090214] px-3 py-1.5 text-xs text-purple-100 hover:border-purple-500/50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload from Gallery</span>
                </button>
              </div>
            )}
            {videoError && <p className="text-xs text-rose-300">{videoError}</p>}
            {isRecordingVideo && (
              <video
                ref={liveVideoPreviewRef}
                autoPlay
                muted
                playsInline
                className="max-h-44 w-full rounded-lg bg-black"
              />
            )}
            {videoUrl && !isRecordingVideo && (
              <video
                controls
                src={videoUrl}
                className="max-h-44 w-full rounded-lg bg-black"
              />
            )}
          </div>
        </div>

        {/* Reservation Duration */}
        <div className="space-y-3 rounded-xl border border-purple-500/25 bg-[#090214] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-purple-100">
            <Clock className="h-4 w-4 text-fuchsia-300" />
            <span>Task Reservation Duration</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_DURATIONS.map((d) => (
              <button
                key={d.label}
                type="button"
                onClick={() => {
                  setUseCustomDuration(false);
                  setPresetSeconds(d.seconds);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                  !useCustomDuration && presetSeconds === d.seconds
                    ? "border-fuchsia-500/60 bg-fuchsia-950/50 font-medium text-white"
                    : "border-purple-500/20 bg-[#110524] text-purple-200/75 hover:border-purple-500/40"
                }`}
              >
                {d.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setUseCustomDuration(true)}
              className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                useCustomDuration
                  ? "border-fuchsia-500/60 bg-fuchsia-950/50 font-medium text-white"
                  : "border-purple-500/20 bg-[#110524] text-purple-200/75 hover:border-purple-500/40"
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
                className="w-28 rounded-lg border border-purple-500/30 bg-[#110524] px-3 py-1.5 text-xs text-white"
              />
              <select
                value={customUnit}
                onChange={(e) =>
                  setCustomUnit(
                    e.target.value as "minutes" | "hours" | "days"
                  )
                }
                className="rounded-lg border border-purple-500/30 bg-[#110524] px-3 py-1.5 text-xs text-white"
              >
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
                <option value="days">Days</option>
              </select>
            </div>
          )}
        </div>

        {/* Audience Targeting */}
        <div className="space-y-4 rounded-xl border border-purple-500/25 bg-[#090214] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">
              Target Audience (Zones, Countries, States, Gender &amp; Users)
            </h3>
            <span className="rounded-md border border-fuchsia-500/30 bg-fuchsia-950/40 px-2.5 py-0.5 text-xs font-semibold text-fuchsia-200">
              {preview.estimatedCount} eligible creators
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["all_users", "All Users"],
                ["filters", "Filter by Zone / Location"],
                ["specific_users", "Target Specific Users"],
                ["combined", "Combine Filters & Users"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setAudienceMode(mode)}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  audienceMode === mode
                    ? "border-fuchsia-500/70 bg-fuchsia-950/50 font-semibold text-white"
                    : "border-purple-500/20 bg-[#110524] text-purple-200/75 hover:border-purple-500/40 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {audienceMode === "combined" && (
            <div className="flex flex-wrap gap-4 rounded-xl border border-purple-500/20 bg-[#110524] p-3 text-xs text-purple-100">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="combineRule"
                  checked={combineRule === "include_either"}
                  onChange={() => setCombineRule("include_either")}
                  className="accent-fuchsia-500"
                />
                <span>Include either group (OR)</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="combineRule"
                  checked={combineRule === "must_match_filters"}
                  onChange={() => setCombineRule("must_match_filters")}
                  className="accent-fuchsia-500"
                />
                <span>Selected users must match filters (AND)</span>
              </label>
            </div>
          )}

          {(audienceMode === "filters" || audienceMode === "combined") && (
            <div className="grid gap-4 md:grid-cols-2">
              <NestedLocationPicker
                label="Origin Zones, Countries & States"
                allCountries={allCountries}
                locationCatalog={effectiveCatalog}
                selectedCountries={originCountries}
                selectedStates={originStates}
                onChangeCountries={setOriginCountries}
                onChangeStates={setOriginStates}
              />

              <NestedLocationPicker
                label="Residence Zones, Countries & States"
                allCountries={allCountries}
                locationCatalog={effectiveCatalog}
                selectedCountries={residenceCountries}
                selectedStates={residenceStates}
                onChangeCountries={setResidenceCountries}
                onChangeStates={setResidenceStates}
              />

              {/* Target Gender */}
              <div className="space-y-2 rounded-xl border border-purple-500/25 bg-[#090214] p-3.5">
                <p className="text-xs font-semibold text-purple-100">
                  Target Gender
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["both", "Both (Male & Female)"],
                      ["male", "Male Only"],
                      ["female", "Female Only"],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setGenderTarget(value)}
                      className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                        genderTarget === value
                          ? "border-fuchsia-500/70 bg-fuchsia-950/50 font-semibold text-white"
                          : "border-purple-500/20 bg-[#110524] text-purple-200/75 hover:border-purple-500/40 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Creator Levels */}
              <div className="space-y-2 rounded-xl border border-purple-500/25 bg-[#090214] p-3.5">
                <p className="text-xs font-semibold text-purple-100">
                  Creator Levels (empty = all levels)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[1, 2, 3, 4, 5, 6].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        setTargetLevels((prev) => toggleNumber(prev, lvl))
                      }
                      className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                        targetLevels.includes(lvl)
                          ? "border-fuchsia-500/70 bg-fuchsia-950/50 font-semibold text-white"
                          : "border-purple-500/20 bg-[#110524] text-purple-200/75 hover:border-purple-500/40"
                      }`}
                    >
                      Level {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {(audienceMode === "specific_users" ||
            audienceMode === "combined") && (
            <div className="space-y-3 rounded-xl border border-purple-500/25 bg-[#090214] p-3.5">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-purple-300/70" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, @username, Member ID, origin, residence..."
                  className="w-full rounded-lg border border-purple-500/30 bg-[#110524] px-3 py-2 text-xs text-white placeholder:text-purple-300/40 focus:border-fuchsia-500/60 focus:outline-none"
                />
              </div>

              <div className="max-h-56 space-y-1.5 overflow-y-auto">
                {filteredDirectory.map((c) => {
                  const isSelected = includedUserIds.includes(c.id);
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-purple-500/15 bg-[#110524] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-white">
                          {c.fullName}
                        </span>{" "}
                        <span className="text-purple-300">@{c.username}</span>{" "}
                        <span className="font-mono text-[11px] text-purple-300/60">
                          ({c.memberId})
                        </span>
                        <span className="ml-2 text-[11px] text-purple-200/60">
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
                        className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                          isSelected
                            ? "border-rose-700/70 bg-rose-950/60 text-rose-200"
                            : "border-fuchsia-500/50 bg-fuchsia-600/80 text-white hover:bg-fuchsia-500"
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

        {/* Audience Preview */}
        <div className="space-y-3 rounded-xl border border-purple-500/25 bg-[#090214] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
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
                className="rounded-lg border border-purple-500/30 bg-[#110524] px-2.5 py-1 text-[11px] text-purple-100 hover:border-purple-500/50"
              >
                Select All Matching
              </button>
              {excludedUserIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setExcludedUserIds([])}
                  className="rounded-lg border border-purple-500/30 bg-[#110524] px-2.5 py-1 text-[11px] text-purple-200 hover:border-purple-500/50"
                >
                  Clear Exclusions ({excludedUserIds.length})
                </button>
              )}
            </div>
          </div>

          <div className="max-h-48 overflow-y-auto rounded-lg border border-purple-500/20">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-[#110524] text-purple-300">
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
                  <tr key={c.id} className="border-t border-purple-500/15">
                    <td className="px-3 py-2 text-white">
                      {c.fullName}{" "}
                      <span className="text-purple-300/70">@{c.username}</span>
                    </td>
                    <td className="px-3 py-2 font-mono text-purple-200/70">
                      {c.memberId}
                    </td>
                    <td className="px-3 py-2 text-purple-200/85">
                      {c.stateOfOrigin}, {c.countryOfOrigin}
                    </td>
                    <td className="px-3 py-2 text-purple-200/85">
                      {c.stateOfResidence}, {c.countryOfResidence}
                    </td>
                    <td className="px-3 py-2 text-purple-200/85">
                      Lv.{c.level}
                    </td>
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

          <label className="flex items-center gap-2 text-xs text-purple-100">
            <input
              type="checkbox"
              checked={confirmedPreview}
              onChange={(e) => setConfirmedPreview(e.target.checked)}
              className="accent-fuchsia-500"
            />
            <span>
              I have reviewed the audience preview (mode: {audienceMode},
              gender: {genderTarget}, {preview.estimatedCount} eligible,{" "}
              {preview.excludedCreators.length} excluded) and confirm publishing.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-fuchsia-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-fuchsia-500 disabled:opacity-50"
        >
          {submitting ? "Publishing..." : "Publish Campaign"}
        </button>
      </form>

      {/* Task Expiration History */}
      <section className="space-y-3 rounded-2xl border border-purple-500/25 bg-[#110524] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ShieldAlert className="h-4 w-4 text-fuchsia-300" />
            <span>Task Reservation &amp; Expiration History</span>
          </div>
          <button
            type="button"
            onClick={() => runReservationExpirationCronAction()}
            className="rounded-xl border border-purple-500/35 bg-purple-950/60 px-3 py-1.5 text-xs font-medium text-purple-100 hover:bg-purple-900/60"
          >
            Run Expiration Sweep Now
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-purple-500/20 text-purple-300">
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
                <tr key={r.id} className="border-b border-purple-500/15">
                  <td className="py-2.5 pr-3 font-semibold text-white">
                    {r.creatorName}
                  </td>
                  <td className="py-2.5 pr-3 font-mono text-purple-300/75">
                    {r.memberId}
                  </td>
                  <td className="py-2.5 pr-3 text-purple-100">
                    {r.campaignTitle}
                  </td>
                  <td className="py-2.5 pr-3 text-purple-200/70">
                    {r.reservedAt}
                  </td>
                  <td className="py-2.5 pr-3 text-purple-200/70">
                    {r.expiresAt}
                  </td>
                  <td className="py-2.5 pr-3 text-purple-200/70">
                    {r.submittedAt
                      ? `Submitted ${r.submittedAt}`
                      : r.expiredAt
                        ? `Expired ${r.expiredAt}`
                        : "—"}
                  </td>
                  <td className="py-2.5 text-xs uppercase text-fuchsia-200">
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