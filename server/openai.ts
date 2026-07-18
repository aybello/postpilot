import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import sharp from "sharp";
import { z } from "zod";
import type { Post, Territory } from "../src/types.js";

// A harmless placeholder keeps demo mode bootable without credentials. Live AI
// routes are enabled only when the server has a real OPENAI_API_KEY.
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "demo-mode-no-api-call",
});

const PostContent = z.object({
  title: z.string(),
  body: z.string(),
  callToAction: z.string(),
  species: z.string(),
  suburb: z.string(),
  season: z.string(),
});

const VisualBrief = z.object({
  species: z.string(),
  speciesDescription: z.string(),
  action: z.string(),
  location: z.string(),
  entryPoint: z.string(),
  season: z.string(),
  timeOfDay: z.string(),
  distance: z.string(),
});

const VisionQA = z.object({
  speciesCorrect: z.boolean(),
  techPresent: z.boolean(),
  appropriate: z.boolean(),
  handsSafe: z.boolean(),
  issues: z.string(),
  confidence: z.number().min(0).max(100),
});

const systemPrompt = `You write Google Business Profile posts for a humane wildlife control franchise. Be friendly, professional, locally aware, and specific. Reference one supplied suburb and one locally relevant species naturally. Include accurate seasonal context, humane exclusion or prevention language, and a clear CTA. Never mention harming, killing, poison, or unsafe handling. Keep the body under 130 words and the title under 60 characters. Avoid generic marketing language and do not use hashtags.`;

export async function generatePostContent(
  territory: Territory,
  month: string,
  week: number,
) {
  const response = await client.responses.parse({
    model: "gpt-5.6",
    reasoning: { effort: "low" },
    input: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `Territory: ${territory.name}\nService: ${territory.serviceLabel}\nSpecies: ${territory.topSpecies.join(", ")}\nSuburbs: ${territory.topSuburbs.join(", ")}\nMonth: ${month}\nWeek: ${week}. Make this post meaningfully different from the other weeks.`,
      },
    ],
    text: { format: zodTextFormat(PostContent, "local_gbp_post") },
  });
  if (!response.output_parsed)
    throw new Error("GPT-5.6 did not return post content");
  return response.output_parsed;
}

export async function buildImagePrompt(title: string, body: string) {
  const response = await client.responses.parse({
    model: "gpt-5.6",
    reasoning: { effort: "low" },
    input: [
      {
        role: "system",
        content:
          "Extract a concrete, safe visual brief for a photorealistic humane wildlife control job. The animal must remain several feet from the technician. The technician touches only tools or building materials.",
      },
      { role: "user", content: `${title}\n\n${body}` },
    ],
    text: { format: zodTextFormat(VisualBrief, "wildlife_visual_brief") },
  });
  const v = response.output_parsed;
  if (!v) throw new Error("GPT-5.6 did not return an image brief");
  return `Candid photo taken by a coworker on a phone during a humane wildlife control job. A wildlife control technician in a plain dark forest-green polo and cap is ${v.action} at the ${v.location} of a suburban residential home, working on ${v.entryPoint} with professional tools. A ${v.speciesDescription} is visible ${v.distance} away. ${v.season} setting, ${v.timeOfDay} natural lighting. Authentic, slightly imperfect phone-photo realism. Technician's hands are on tools and building materials only, never touching or holding the animal. No text, no watermark, no visible logos, no traps, no cages, no injured animals.`;
}

function overlaySvg(territory: Territory) {
  const esc = (s: string) =>
    s.replace(
      /[&<>]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!,
    );
  return Buffer.from(
    `<svg width="1200" height="112"><rect width="1200" height="112" fill="#123b2d" fill-opacity="0.94"/><circle cx="55" cy="56" r="24" fill="#d9f46c"/><path d="M44 55c8-15 23-15 28 0-5 14-19 18-28 0Z" fill="#123b2d"/><text x="96" y="49" font-family="Arial" font-size="26" font-weight="700" fill="white">Skedaddle</text><text x="96" y="76" font-family="Arial" font-size="16" fill="#c7d6d0">${esc(territory.serviceLabel)} · ${esc(territory.city)}</text></svg>`,
  );
}

export async function generateImage(prompt: string, territory: Territory) {
  const response = await client.images.generate({
    model: "gpt-image-2",
    prompt,
    n: 1,
    size: "1536x1024",
    quality: "high",
  });
  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error("GPT Image 2 returned no image");
  const id = randomUUID();
  const directory = path.resolve("public/generated");
  await fs.mkdir(directory, { recursive: true });
  const outputPath = path.join(directory, `${id}.jpg`);
  await sharp(Buffer.from(b64, "base64"))
    .resize(1200, 900, { fit: "cover" })
    .composite([{ input: overlaySvg(territory), top: 788, left: 0 }])
    .jpeg({ quality: 91 })
    .toFile(outputPath);
  return {
    imageUrl: `/generated/${id}.jpg`,
    imageDataUrl: `data:image/jpeg;base64,${await fs.readFile(outputPath, "base64")}`,
  };
}

export async function validateImage(
  imageDataUrl: string,
  expectedSpecies: string,
) {
  const response = await client.responses.parse({
    model: "gpt-5.6",
    reasoning: { effort: "low" },
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: `Quality-check this generated image for a professional humane wildlife control Google Business Profile post. Expected species: ${expectedSpecies}. Confirm the species is recognizable, a technician is present, the scene is realistic and appropriate, and the technician is not touching or holding the animal. Be strict. Return concise issues and a 0-100 confidence score.`,
          },
          { type: "input_image", image_url: imageDataUrl, detail: "high" },
        ],
      },
    ],
    text: { format: zodTextFormat(VisionQA, "visual_quality_assurance") },
  });
  if (!response.output_parsed)
    throw new Error("GPT-5.6 Vision did not return QA results");
  return response.output_parsed;
}

export async function generateLivePost(
  territory: Territory,
  month: string,
  week: number,
): Promise<Post> {
  const content = await generatePostContent(territory, month, week);
  const imagePrompt = await buildImagePrompt(content.title, content.body);
  let latest: Awaited<ReturnType<typeof generateImage>> | undefined;
  let qa: Awaited<ReturnType<typeof validateImage>> | undefined;
  for (let attempt = 0; attempt < 3; attempt++) {
    latest = await generateImage(
      attempt
        ? `${imagePrompt}\nPrevious attempt failed QA. Make the ${content.species} unmistakably recognizable and keep the technician clearly visible.`
        : imagePrompt,
      territory,
    );
    qa = await validateImage(latest.imageDataUrl, content.species);
    if (qa.speciesCorrect && qa.techPresent && qa.appropriate && qa.handsSafe)
      break;
  }
  if (!latest || !qa) throw new Error("Image generation failed");
  const date = new Date(2026, 6, 6 + (week - 1) * 7);
  return {
    id: randomUUID(),
    territoryId: territory.id,
    ...content,
    imageUrl: latest.imageUrl,
    imagePrompt,
    status: "draft",
    scheduledDate: date.toISOString().slice(0, 10),
    qa,
    generatedBy: "live",
  };
}
