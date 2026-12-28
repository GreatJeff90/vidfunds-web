export const PLATFORMS = [
  "tiktok",
  "instagram",
  "youtube",
  "facebook",
  "x",
] as const;

export type PlatformId = (typeof PLATFORMS)[number];
export type TaskTypeId = "topic" | "reaction";
export type AudienceMode =
  | "all_users"
  | "filters"
  | "specific_users"
  | "combined";
export type CombineRule = "include_either" | "must_match_filters";
export type GenderTarget = "male" | "female";

export interface CreatorRecord {
  id: string;
  memberId: string;
  fullName: string;
  username: string;
  gender?: string | null;
  countryOfOrigin: string;
  stateOfOrigin: string;
  countryOfResidence: string;
  stateOfResidence: string;
  level: number;
  accountStatus: string;
}

export interface CampaignTargetingConfig {
  audienceMode: AudienceMode;
  combineRule: CombineRule;
  originCountries: string[]; // empty = unrestricted (All)
  originStates: string[]; // empty = unrestricted (All)
  residenceCountries: string[]; // empty = unrestricted (All)
  residenceStates: string[]; // empty = unrestricted (All)
  targetLevels: number[]; // empty = unrestricted (All 1-6)
  targetGenders?: string[]; // empty = unrestricted (Both male & female)
  includedUserIds: string[];
  excludedUserIds: string[];
}

export function matchesTargetingFilters(
  creator: CreatorRecord,
  config: CampaignTargetingConfig
): boolean {
  if (
    config.originCountries.length > 0 &&
    !config.originCountries.includes(creator.countryOfOrigin)
  ) {
    return false;
  }

  if (
    config.originStates.length > 0 &&
    !config.originStates.includes(creator.stateOfOrigin)
  ) {
    return false;
  }

  if (
    config.residenceCountries.length > 0 &&
    !config.residenceCountries.includes(creator.countryOfResidence)
  ) {
    return false;
  }

  if (
    config.residenceStates.length > 0 &&
    !config.residenceStates.includes(creator.stateOfResidence)
  ) {
    return false;
  }

  if (
    config.targetLevels.length > 0 &&
    !config.targetLevels.includes(creator.level)
  ) {
    return false;
  }

  const targetGenders = config.targetGenders ?? [];
  if (targetGenders.length > 0) {
    const creatorGender = (creator.gender ?? "").toLowerCase();
    if (!targetGenders.includes(creatorGender)) {
      return false;
    }
  }

  return true;
}

export function evaluateAudiencePreview(
  creators: CreatorRecord[],
  config: CampaignTargetingConfig
) {
  const excludedSet = new Set(config.excludedUserIds);
  const includedSet = new Set(config.includedUserIds);

  const eligibleCreators: CreatorRecord[] = [];
  const excludedCreators: CreatorRecord[] = [];

  for (const creator of creators) {
    if (creator.accountStatus !== "active") continue;

    if (excludedSet.has(creator.id)) {
      excludedCreators.push(creator);
      continue;
    }

    const isManual = includedSet.has(creator.id);
    const matchesFilters = matchesTargetingFilters(creator, config);

    let qualifies = false;
    switch (config.audienceMode) {
      case "all_users":
        qualifies = true;
        break;
      case "filters":
        qualifies = matchesFilters;
        break;
      case "specific_users":
        qualifies = isManual;
        break;
      case "combined":
        qualifies =
          config.combineRule === "must_match_filters"
            ? isManual && matchesFilters
            : isManual || matchesFilters;
        break;
    }

    if (qualifies) {
      eligibleCreators.push(creator);
    }
  }

  const manuallySelectedCreators = creators.filter((c) =>
    includedSet.has(c.id)
  );

  return {
    estimatedCount: eligibleCreators.length,
    eligibleCreators,
    manuallySelectedCreators,
    excludedCreators,
  };
}

export function durationToSeconds(
  value: number,
  unit: "minutes" | "hours" | "days"
): number {
  const safe = Math.max(1, Math.floor(value || 1));
  if (unit === "minutes") return safe * 60;
  if (unit === "hours") return safe * 3600;
  return safe * 86400;
}