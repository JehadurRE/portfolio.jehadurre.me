import rawSnapshot from "./generated/live-snapshot.json";
import type { LivePortfolioSnapshot } from "@/scripts/sync-portfolio-data";

export type {
  LivePortfolioSnapshot,
  SnapshotContributionDay,
  SnapshotCredlyBadge,
  SnapshotDevToArticle,
  SnapshotGithubRepo,
  SnapshotPublishedPackage,
} from "@/scripts/sync-portfolio-data";

export const liveSnapshot = rawSnapshot as LivePortfolioSnapshot;
