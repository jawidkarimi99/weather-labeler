import { describe, it, expect } from "vitest";
import { createEmptyAggregate, applyCountedVote, type Vote } from "./consensus";
import type { PrimaryLabel } from "./labels";

function vote(userId: string, label: PrimaryLabel): Vote {
  return { userId, label, votedAt: Date.now() };
}

describe("consensus engine", () => {
  it("finalizes with majority at K=10", () => {
    let agg = createEmptyAggregate("img1", 10);

    const votes: Vote[] = [
      vote("u1", "RAIN"),
      vote("u2", "RAIN"),
      vote("u3", "RAIN"),
      vote("u4", "RAIN"),
      vote("u5", "RAIN"),
      vote("u6", "RAIN"),
      vote("u7", "CLEAR"),
      vote("u8", "CLEAR"),
      vote("u9", "CLEAR"),
      vote("u10", "CLEAR"),
    ];

    for (const v of votes) agg = applyCountedVote(agg, v);

    expect(agg.reviewCount).toBe(10);
    expect(agg.status).toBe("FINAL");
    expect(agg.finalLabel).toBe("RAIN");
    expect(agg.agreementRatio).toBeCloseTo(0.6);
  });

  it("flags when no majority exists", () => {
    let agg = createEmptyAggregate("img2", 10);

    const votes: Vote[] = [
      vote("u1", "RAIN"),
      vote("u2", "RAIN"),
      vote("u3", "RAIN"),
      vote("u4", "RAIN"),
      vote("u5", "RAIN"),
      vote("u6", "CLEAR"),
      vote("u7", "CLEAR"),
      vote("u8", "CLEAR"),
      vote("u9", "CLEAR"),
      vote("u10", "CLEAR"),
    ];

    for (const v of votes) agg = applyCountedVote(agg, v);

    expect(agg.reviewCount).toBe(10);
    expect(agg.status).toBe("FLAGGED");
    expect(agg.finalLabel).toBeUndefined();
    expect(agg.agreementRatio).toBeCloseTo(0.5);
  });

  it("never counts more than K votes", () => {
    let agg = createEmptyAggregate("img3", 10);

    for (let i = 1; i <= 12; i++) {
      agg = applyCountedVote(agg, vote(`u${i}`, "FOG"));
    }

    expect(agg.reviewCount).toBe(10);
    expect(agg.status).toBe("FINAL");
    expect(agg.finalLabel).toBe("FOG");
    expect(agg.agreementRatio).toBeCloseTo(1.0);
  });
});
