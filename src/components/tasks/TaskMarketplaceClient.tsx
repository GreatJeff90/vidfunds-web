"use client";

import TaskMarketplace, {
  type CreatorEligibility,
  type MarketplaceCampaign,
} from "@/components/tasks/TaskMarketplace";
import { grabTaskAction } from "@/app/dashboard/tasks/actions";

export default function TaskMarketplaceClient({
  campaigns,
  eligibility,
  ngnPerVfp,
}: {
  campaigns: MarketplaceCampaign[];
  eligibility: CreatorEligibility;
  ngnPerVfp: number;
}) {
  return (
    <TaskMarketplace
      campaigns={campaigns}
      eligibility={eligibility}
      ngnPerVfp={ngnPerVfp}
      onGrabTask={(campaignId) => grabTaskAction(campaignId)}
    />
  );
}