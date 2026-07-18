import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { seedPosts, territories } from "./seed.js";
import { generateLivePost } from "./openai.js";
import { storageProxyHandler } from "./storageProxy.js";
import type { Post } from "../src/types.js";

const app = express();
const port = Number(process.env.PORT || 8787);
const demoMode =
  process.env.DEMO_MODE !== "false" || !process.env.OPENAI_API_KEY;
let posts: Post[] = structuredClone(seedPosts);

const demoCopy: Record<
  string,
  {
    title: string;
    body: (suburb: string) => string;
    cta: string;
    image: string;
  }
> = {
  raccoons: {
    title: "A quiet attic can have a very curious visitor.",
    body: (suburb) =>
      `Raccoons around ${suburb} are active this season, and a loose attic vent can look like an open invitation. We find how they entered, guide them out humanely, and reinforce the vulnerable area without separating mothers from their young.`,
    cta: "Schedule your property assessment",
    image: "/manus-storage/hamilton-raccoon_0cde248c.png",
  },
  squirrels: {
    title: "Squirrels found the weak spot. We found the fix.",
    body: (suburb) =>
      `That scratching above the ceiling in ${suburb} may be more than the house settling. Squirrels test rooflines for protected nesting spaces, so our team finds the entry point, installs a humane one-way exit, and seals the structure for a lasting solution.`,
    cta: "Book a humane home inspection",
    image: "/manus-storage/milwaukee-squirrel_d65b964a.png",
  },
  bats: {
    title: "Bats belong in the sky, not behind your eaves.",
    body: (suburb) =>
      `Warm evenings in ${suburb} keep local bats active. If you notice movement around a roof vent at dusk, the safe answer is a careful exclusion plan. We locate the roost, respect seasonal timing, and protect the opening once every bat is safely out.`,
    cta: "Talk to a wildlife specialist",
    image: "/manus-storage/atlanta-bat_86146503.png",
  },
  skunks: {
    title: "Small foundation gaps can create a big welcome.",
    body: (suburb) =>
      `A skunk only needs a small opening to settle beneath a ${suburb} home or deck. We look for tracks, disturbed soil, and hidden access points before installing a humane exclusion solution and reinforcing the area against a return visit.`,
    cta: "Protect your home humanely",
    image: "/manus-storage/milwaukee-skunk_dbffd45b.png",
  },
};

app.use(cors());
app.use("/manus-storage", storageProxyHandler);
app.use(express.json({ limit: "2mb" }));
app.get("/api/health", (_req, res) =>
  res.json({
    ok: true,
    demoMode,
    models: ["gpt-5.6", "gpt-image-2", "gpt-5.6-vision"],
  }),
);
app.get("/api/dashboard", (_req, res) =>
  res.json({ territories, posts, demoMode }),
);

app.post("/api/generate", async (req, res) => {
  try {
    const territory = territories.find((t) => t.id === req.body.territoryId);
    const count = Math.max(1, Math.min(4, Number(req.body.count || 4)));
    if (!territory)
      return res.status(404).json({ error: "Territory not found" });
    let created: Post[];
    if (demoMode) {
      created = Array.from({ length: count }, (_, i) => {
        const supportedSpecies = territory.topSpecies.filter(
          (species) => demoCopy[species],
        );
        const species = supportedSpecies[i % supportedSpecies.length];
        const suburb = territory.topSuburbs[i % territory.topSuburbs.length];
        const copy = demoCopy[species] || demoCopy.squirrels;
        return {
          id: randomUUID(),
          territoryId: territory.id,
          title: copy.title,
          body: copy.body(suburb),
          callToAction: copy.cta,
          species: species.replace(/s$/, ""),
          suburb,
          season: "Summer",
          imageUrl: copy.image,
          imagePrompt: `Candid realistic phone photo during a humane wildlife control visit in ${suburb}. A uniformed technician inspects and seals a residential entry point while a ${species.replace(/s$/, "")} remains visible several feet away. Hands on tools and building materials only. No contact, traps, cages, text, logos, or watermark.`,
          scheduledDate: `2026-07-${String(6 + i * 7).padStart(2, "0")}`,
          status: "draft",
          qa: {
            speciesCorrect: true,
            techPresent: true,
            appropriate: true,
            handsSafe: true,
            issues: "None",
            confidence: 96 + (i % 4),
          },
          generatedBy: "demo",
        };
      });
    } else {
      created = [];
      for (let i = 0; i < count; i++)
        created.push(
          await generateLivePost(territory, req.body.month || "July", i + 1),
        );
    }
    posts = [...created, ...posts];
    res.json({ posts: created, demoMode });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Generation failed",
    });
  }
});

app.post("/api/posts/:id/approve", (req, res) => {
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  post.status = "approved";
  res.json({ post });
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
app.use("/generated", express.static(path.join(root, "public/generated")));
if (process.env.NODE_ENV === "production") {
  const clientDist = path.join(root, "dist/public");
  app.use(express.static(clientDist));
  app.use((_req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

app.listen(port, () =>
  console.log(
    `PostPilot API running on http://localhost:${port} (${demoMode ? "demo" : "live"} mode)`,
  ),
);
