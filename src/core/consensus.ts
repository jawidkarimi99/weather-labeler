import { PRIMARY_LABELS, type PrimaryLabel } from "./labels";

export type Vote = {
  userId: string;
  label: PrimaryLabel;
  votedAt: number;
};

export type ImageAggregate = {
  imageId: string;
  thresholdK: number;
  reviewCount: number;
  votes: Record<PrimaryLabel, number>;
  status: "OPEN" | "FINAL" | "FLAGGED";
  finalLabel?: PrimaryLabel;
  agreementRatio?: number;
};

export function createEmptyAggregate(
  imageId: string,
  thresholdK: number
): ImageAggregate {
  if (!Number.isInteger(thresholdK) || thresholdK <= 0) {
    throw new Error(`thresholdK must be positive. Got ${thresholdK}`);
  }

  const votes = Object.fromEntries(
    PRIMARY_LABELS.map(l => [l, 0])
  ) as Record<PrimaryLabel, number>;

  return {
    imageId,
    thresholdK,
    reviewCount: 0,
    votes,
    status: "OPEN",
  };
}

export function applyCountedVote(
  agg: ImageAggregate,
  vote: Vote
): ImageAggregate {
  if (agg.status !== "OPEN") return agg;
  if (agg.reviewCount >= agg.thresholdK) return agg;

  const next: ImageAggregate = {
    ...agg,
    reviewCount: agg.reviewCount + 1,
    votes: {
      ...agg.votes,
      [vote.label]: agg.votes[vote.label] + 1,
    },
  };

  if (next.reviewCount === next.thresholdK) {
    return finalize(next);
  }

  return next;
}

export function finalize(agg: ImageAggregate): ImageAggregate {
  if (agg.reviewCount !== agg.thresholdK) return agg;

  let bestLabel: PrimaryLabel = PRIMARY_LABELS[0];
  let bestCount = -1;

  for (const label of PRIMARY_LABELS) {
    if (agg.votes[label] > bestCount) {
      bestCount = agg.votes[label];
      bestLabel = label;
    }
  }

  const majorityNeeded = Math.floor(agg.thresholdK / 2) + 1;
  const agreementRatio = bestCount / agg.thresholdK;

  if (bestCount >= majorityNeeded) {
    return {
      ...agg,
      status: "FINAL",
      finalLabel: bestLabel,
      agreementRatio,
    };
  }

  return {
    ...agg,
    status: "FLAGGED",
    agreementRatio,
  };
}
