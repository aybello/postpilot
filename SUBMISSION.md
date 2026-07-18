# PostPilot · OpenAI Build Week Submission Kit

## One-line description

PostPilot generates a month of locally relevant, visually verified Google Business Profile content for every franchise territory in one click.

## Devpost description

Franchise businesses face a content paradox: every location needs to feel local, but the brand team cannot manually research, write, source imagery for, and review weekly Google Business Profile posts across dozens of territories.

PostPilot turns each territory's structured knowledge into an approval-ready local content calendar. The system knows the market's services, species, suburbs, and seasonality. GPT-5.6 writes a locally specific post as a strict structured output, then converts that copy into a detailed visual brief. GPT Image 2 generates an original, photorealistic job-site scene. Finally, GPT-5.6 Vision checks the image for the correct species, a visible technician, realistic presentation, humane handling, and brand suitability. Failed images are automatically regenerated.

The result is not a generic caption generator. It is an end-to-end franchise content operation: dashboard, territory intelligence, monthly batch generation, approval queue, scheduled dates, branded assets, and an auditable AI quality trail.

PostPilot was inspired by a real operational problem inside franchise SEO. The demo uses humane wildlife control because local species and seasonal behaviour make the need for true market-level relevance especially obvious. The same architecture extends to home services, automotive, healthcare, fitness, and any franchise network where local credibility matters.

## Why GPT-5.6 is essential

GPT-5.6 is used twice before image generation and once after it. It writes controlled local copy, extracts a strict visual specification, and sees the final image to decide whether it is safe to deliver. Removing GPT-5.6 breaks the core workflow, not just a decorative chat feature.

## Three-minute demo script

**0:00–0:18**

“A franchise with 19 territories needs 76 local Google Business Profile posts every month. Today, that means research, copy, image sourcing, and review for every single location. PostPilot does the entire workflow in one click.”

Show the Overview dashboard. Point to 76 posts, 94% approval, 31.5 hours returned, and the territory cards.

**0:18–0:42**

Open Milwaukee. Show the local species and suburb context.

“Every territory has its own context: the services, wildlife, suburbs, and seasonality that make a post sound genuinely local.”

**0:42–1:28**

Click **Generate content**, select Milwaukee and four posts, then run generation.

“GPT-5.6 first writes locally specific copy as a structured output. It reads that copy again to build a precise, safe visual brief. GPT Image 2 creates an original job-site scene. Then GPT-5.6 Vision checks the species, technician, realism, humane handling, and brand suitability. If an image fails, PostPilot tries again.”

Let the four pipeline stages animate.

**1:28–2:15**

Open one generated post.

“The result arrives with the post copy, CTA, original image, scheduled date, branded overlay, and a visible QA trace. The reviewer can approve it or regenerate just the image.”

Point to the 98% confidence QA panel and approve the post.

**2:15–2:42**

Open Content Library, use a filter, then show Brand Settings.

“The team gets one approval queue across the entire network. Brand language, visual identity, and the OpenAI model pipeline stay consistent while the content itself stays local.”

**2:42–3:00**

Return to Overview.

“PostPilot turns territory intelligence into local relevance at franchise scale. Seventy-six posts. Nineteen territories. One intelligent workflow.”

## Suggested submission answers

**Category:** Work & Productivity

**Built with:** Codex, GPT-5.6, GPT Image 2, OpenAI Responses API, OpenAI Image API, React, TypeScript, Express, Sharp

**The hardest technical problem:** Creating an automated visual QA loop that can reject an image when the species, technician, realism, or humane-handling constraints are wrong, then regenerate with targeted feedback.

**What is next:** Google Business Profile publishing, reusable brand templates, Postgres and object storage, organizations and approval roles, performance analytics, and automated learning from reviewer feedback.

## Final checklist

- [x] Responsive working product
- [x] Instant competition demo mode
- [x] Live OpenAI API implementation
- [x] GPT-5.6 Structured Outputs
- [x] GPT Image 2 generation
- [x] GPT-5.6 Vision QA and retry loop
- [x] Original demo imagery
- [x] README and architecture explanation
- [x] Production build passes
- [x] Automated tests pass
- [ ] Publish public GitHub repository
- [ ] Deploy to a public URL
- [ ] Record and upload demo video under three minutes
- [ ] Add Codex session ID to submission
- [ ] Submit to Devpost under Work & Productivity
