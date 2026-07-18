import { describe, expect, it } from "vitest";
import { seedPosts, territories } from "./seed";

describe("PostPilot demo data", () => {
  it("keeps every post attached to a real territory", () => {
    const ids = new Set(territories.map((t) => t.id));
    expect(seedPosts.every((post) => ids.has(post.territoryId))).toBe(true);
  });

  it("ships demo posts with a complete QA trace", () => {
    expect(
      seedPosts.every(
        (post) =>
          post.qa.appropriate &&
          post.qa.handsSafe &&
          post.imagePrompt.length > 80,
      ),
    ).toBe(true);
  });
});
