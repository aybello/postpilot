export type Territory = {
  id: string;
  name: string;
  city: string;
  region: string;
  country: string;
  topSpecies: string[];
  topSuburbs: string[];
  serviceLabel: string;
  postsGenerated: number;
  approved: number;
  reach: string;
  image: string;
  accent: string;
};

export type QACheck = {
  speciesCorrect: boolean;
  techPresent: boolean;
  appropriate: boolean;
  handsSafe: boolean;
  issues: string;
  confidence: number;
};

export type Post = {
  id: string;
  territoryId: string;
  title: string;
  body: string;
  callToAction: string;
  species: string;
  suburb: string;
  season: string;
  imageUrl: string;
  imagePrompt: string;
  status: "draft" | "approved" | "posted";
  scheduledDate: string;
  qa: QACheck;
  generatedBy: "demo" | "live";
};

export type GenerationStage = "content" | "extraction" | "image" | "qa" | "complete";
