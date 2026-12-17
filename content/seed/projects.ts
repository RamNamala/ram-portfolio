import type { ProjectInput } from "../../lib/schemas.ts";

/**
 * Seed data for the five starting projects (three current, two academic).
 * Facts come only from PROMPT.md §3 and the _source/ resumes and reports.
 * Privacy: no teammate names, no roll numbers, no hackathon/expo dates or
 * durations. I-MACH: nothing from the do-not-claim list; inference is
 * described as "ran locally" (the run log shows TensorFlow skipped the GPU).
 *
 * After seeding, these are edited from /admin; this file is only the
 * starting point.
 */
export type ProjectSeed = Omit<ProjectInput, "id"> & {
  coverFile?: string;
  galleryFiles?: string[];
};

const img = (slug: string) => `/images/projects/${slug}/architecture.svg`;

export const projectSeeds: ProjectSeed[] = [
  {
    slug: "zero-trust-ai-control-plane",
    title: "Zero-Trust AI Control Plane",
    summary:
      "Multi-provider AI gateway with JWT/RBAC, rate limiting, MCP tool routing, reversible PII redaction and failover, backed by 348 tests in CI.",
    order: 1,
    status: "shipped",
    category: ["AI Platform", "Agents"],
    tags: [
      "JWT / RBAC",
      "Rate limiting",
      "MCP",
      "PII redaction",
      "Failover",
      "Multi-provider LLM",
      "GitHub Actions",
    ],
    featured: true,
    published: true,
    award: null,
    role: null,
    team_size: null,
    repo_url: "https://github.com/RamNamala/zero-trust-ai-control-plane",
    demo_url: null,
    cover_path: img("zero-trust-ai-control-plane"),
    gallery_paths: [],
    metrics: [{ label: "automated unit & integration tests in CI", value: "348" }],
    body_md: `## Problem

Applications and agents that call several LLM providers need the same controls on every call: who may call, how often, which tools an agent may reach, what sensitive data leaves, and what happens when a provider is slow or down. Re-implementing that in each app duplicates the work and lets the rules drift apart.

## My role

I designed and built the control plane and open-sourced it.

## Approach

A single, deterministic gateway sits in front of every provider and enforces the policies on each request:

- **JWT / RBAC authentication**: every caller is identified and authorized.
- **Rate limiting**: per-caller limits.
- **Reversible PII redaction**: sensitive values are replaced before a prompt leaves the gateway and can be restored afterwards.
- **Scoped MCP tool routing**: agents reach tools through the gateway with scoped permissions.
- **Timeout and failover policies**: requests can fall over across providers.

![Zero-Trust AI Control Plane: a client calls one gateway that applies JWT/RBAC, rate limiting, reversible PII redaction, MCP tool routing and timeout/failover before reaching multiple LLM providers and MCP tools.](${img("zero-trust-ai-control-plane")})

## Key decisions

- **One enforcement point instead of per-app controls.** Auth, limits, redaction and routing live in one place, so every caller gets the same rules.
- **Reversible rather than one-way redaction.** Models don't see the raw values, while callers can still get a usable answer back.
- **Failover as policy.** Timeouts and provider fallbacks are part of the gateway's configuration rather than each client's code.

## Results

- **348 automated unit and integration tests** run continuously in GitHub Actions CI.
`,
  },
  {
    slug: "agentic-rag-microservice",
    title: "Agentic RAG Microservice",
    summary:
      "Containerized FastAPI retrieval service: a four-node LangGraph StateGraph over FAISS, with Pydantic validation and grounded citations.",
    order: 2,
    status: "shipped",
    category: ["Agents", "AI Platform"],
    tags: ["FastAPI", "LangGraph", "FAISS", "Pydantic", "Docker", "RAG"],
    featured: true,
    published: true,
    award: null,
    role: null,
    team_size: null,
    repo_url: "https://github.com/RamNamala/Policy-rag-agent",
    demo_url: null,
    cover_path: img("agentic-rag-microservice"),
    gallery_paths: [],
    metrics: [{ label: "LangGraph StateGraph nodes", value: "4" }],
    body_md: `## Problem

Question answering over policy documents is only useful if every answer is grounded in the source text and comes back in a predictable shape. The goal was a small service that could be deployed quickly as a template for grounded enterprise Q&A.

## My role

I designed and built the service.

## Approach

- A **FastAPI** service, containerized with Docker.
- A **four-node LangGraph StateGraph** orchestrates the request, passing shared state between steps.
- **FAISS** vector indexing with dense embeddings handles retrieval.
- Answers are synthesized with **grounded citations**.
- **Pydantic** schemas strictly validate the structured output.

![Agentic RAG Microservice: a question enters a containerized FastAPI service, flows through a four-node LangGraph StateGraph that retrieves from a FAISS index, is validated by Pydantic, and returns an answer with grounded citations.](${img("agentic-rag-microservice")})

## Key decisions

- **An explicit graph instead of one long prompt chain.** Each step is its own node with shared state, which keeps the flow inspectable.
- **Strict schema validation.** Output that doesn't match the Pydantic contract is rejected instead of being passed on.
- **Template-first.** Containerized so it can be redeployed for other document sets.
`,
  },
  {
    slug: "ai-desktop-workflow-tracker",
    title: "AI-Assisted Desktop Workflow & Tracking App",
    summary:
      "Local-first Tauri 2 desktop app (React, TypeScript, Tailwind, SQLite) that turns natural-language input into structured tracking via LLM parsing.",
    order: 3,
    status: "shipped",
    category: ["Full-stack", "AI Platform"],
    tags: ["Tauri 2", "React", "TypeScript", "Tailwind CSS", "SQLite", "LLM parsing"],
    featured: true,
    published: true,
    award: null,
    role: null,
    team_size: null,
    repo_url: null,
    demo_url: null,
    cover_path: img("ai-desktop-workflow-tracker"),
    gallery_paths: [],
    metrics: [],
    body_md: `## Problem

Tracking multi-step work usually means filling in forms. The goal was to let a user type what happened in plain language and have the app turn it into structured tracking records, stored locally.

## My role

I designed and built the application end to end.

## Approach

- A native **Tauri 2** desktop app with a **React**, **TypeScript** and **Tailwind CSS** interface.
- **Structured LLM capture parsing** turns unstructured natural-language input into structured records.
- Records persist deterministically in a local **SQLite** database, so the app is local-first.

![AI-Assisted Desktop Workflow & Tracking App: inside a local-first Tauri 2 app, natural-language capture goes through structured LLM parsing into SQLite, shown in a React, TypeScript and Tailwind CSS interface.](${img("ai-desktop-workflow-tracker")})

## Key decisions

- **Local-first storage.** Data lives in SQLite on the user's machine.
- **Structured output from the LLM.** The model's job is to fill a defined structure, not to produce free text.
- **A desktop shell (Tauri 2) around a web UI** for low-latency client-side integration.

## Links

The source isn't public yet.
`,
  },
  {
    slug: "fresh-farms",
    title: "Fresh Farms: Stubble Management Platform",
    summary:
      "Hackathon-winning marketplace connecting farmers and industry buyers so crop stubble is sold and moved instead of burned.",
    order: 10,
    status: "archived",
    category: ["Academic", "Full-stack"],
    tags: ["Python", "Django", "SQLite", "HTML/CSS", "Bootstrap"],
    featured: false,
    published: true,
    award: "1st place, KL University Hyderabad hackathon",
    role: "Team lead",
    team_size: 5,
    repo_url: null,
    demo_url: null,
    cover_path: img("fresh-farms"),
    gallery_paths: [],
    metrics: [
      { label: "place at the KL University Hyderabad hackathon", value: "1st" },
      { label: "team members", value: "5" },
    ],
    body_md: `## Problem

The problem was assigned to our team at the event, under the Agriculture theme. Farmers in North India burn crop stubble, which drives air pollution and degrades the soil, while many industries can use stubble: fodder, bio-power, packaging, fertilizer, paper and mushroom cultivation.

## My role

I led a team of five.

## What we built

A marketplace that connects farmers with industry buyers so stubble gets sold and moved instead of burned. Stubble flows **Farmer → Warehouse → Consumer**.

Three role-based modules, each with its own sign-up, login and dashboard:

- **Farmer**: list and manage stubble, and manage payments.
- **Consumer**: browse farmers, book stubble and arrange transport.
- **Admin**: validate farmers and consumers, and control all bookings and transactions.

![Fresh Farms: stubble moves from farmer to warehouse to consumer; a Django app with SQLite has Farmer, Consumer and Admin modules with separate sign-up, login and dashboards.](${img("fresh-farms")})

## Tech

Python and Django (auth, ORM, templates), SQLite, and HTML/CSS with Bootstrap.

## Result

**1st place**, judged by an Enterprise Architect from Intel.
`,
  },
  {
    slug: "i-mach",
    title: "I-MACH: Image Captioning with a CNN-LSTM",
    summary:
      "Project Expo winner: a Keras CNN-LSTM that captions images, with Xception image features and an LSTM language model trained on Flickr8k.",
    order: 11,
    status: "archived",
    category: ["Academic", "ML/CV"],
    tags: ["Python", "Keras", "TensorFlow", "NumPy", "Pillow", "Jupyter"],
    featured: false,
    published: true,
    award: "1st place, KL University Hyderabad Project Expo",
    role: null,
    team_size: 3,
    repo_url: null,
    demo_url: null,
    cover_path: img("i-mach"),
    gallery_paths: [],
    metrics: [
      { label: "place at the KL University Hyderabad Project Expo", value: "1st" },
      { label: "vocabulary tokens", value: "7,577" },
      { label: "Flickr8k images", value: "8,092" },
    ],
    body_md: `## Problem

Describe the content of an image in a natural-language sentence. Captioning helps visually impaired users understand images and makes photo collections searchable.

## My role

Built with a team of three.

## Approach

A CNN encoder and an LSTM language model, merged into one Keras model:

- **Image branch:** images are resized to 299×299 and passed through **Xception pretrained on ImageNet** (\`include_top=False\`, global average pooling), giving a 2048-d feature. The features are extracted once and cached. Then Dropout(0.5) → Dense(256, ReLU).
- **Text branch:** the caption so far goes through Embedding(256, \`mask_zero\`) → Dropout(0.5) → LSTM(256).
- **Decoder:** the two branches are merged by addition → Dense(256, ReLU) → softmax over a **7,577-token** vocabulary, predicting the next word. Captions are wrapped in \`<start>\` / \`<end>\` tokens, with a maximum length of 32.

![I-MACH: image to Xception to 2048-d to Dense 256, plus caption to Embedding to LSTM 256; the branches are added, then Dense 256 and softmax over 7,577 tokens predict the next word.](${img("i-mach")})

## Data & training

- **Flickr8k**: 8,092 images × 5 captions each, with 6,000 images used for training.
- **Caption cleaning**: lowercasing, removing punctuation, and dropping numeric and single-character tokens; a Keras Tokenizer builds the vocabulary.
- **Training**: Adam with categorical cross-entropy, a custom Python data generator, 10 epochs, and a checkpoint saved per epoch.
- **Inference** ran locally.

## Example outputs

Real captions generated by the trained model:

> "motorcycle racer is riding on the track"

> "black dog is running through the water"

## Tech

Python, Keras / TensorFlow, NumPy, Pillow, tqdm and Jupyter.

## Result

**1st place** at the KL University Hyderabad Project Expo.
`,
  },
];
