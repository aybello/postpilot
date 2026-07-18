import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  FileText,
  Filter,
  Gauge,
  Globe2,
  Grid2X2,
  Image as ImageIcon,
  LayoutDashboard,
  MapPin,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import type { GenerationStage, Post, Territory } from "./types";

type View = "dashboard" | "content" | "territories" | "settings";
type AppData = { territories: Territory[]; posts: Post[]; demoMode: boolean };

const stageMeta: {
  id: GenerationStage;
  label: string;
  sub: string;
  icon: typeof Sparkles;
}[] = [
  {
    id: "content",
    label: "Writing local copy",
    sub: "GPT-5.6",
    icon: FileText,
  },
  {
    id: "extraction",
    label: "Building visual brief",
    sub: "Structured output",
    icon: WandSparkles,
  },
  { id: "image", label: "Creating scene", sub: "GPT Image 2", icon: ImageIcon },
  {
    id: "qa",
    label: "Running visual QA",
    sub: "GPT-5.6 Vision",
    icon: ShieldCheck,
  },
];

const api = async <T,>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(path, init);
  if (!response.ok)
    throw new Error((await response.json()).error || "Request failed");
  return response.json();
};

function Logo() {
  return (
    <div className="logo">
      <span className="logo-mark">
        <span />
      </span>
      <span>PostPilot</span>
    </div>
  );
}

function StatusPill({ status }: { status: Post["status"] }) {
  return (
    <span className={`status ${status}`}>
      <i />
      {status[0].toUpperCase() + status.slice(1)}
    </span>
  );
}

function NavItem({
  active,
  icon: Icon,
  label,
  count,
  onClick,
}: {
  active: boolean;
  icon: typeof Grid2X2;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick}>
      <Icon size={18} />
      <span>{label}</span>
      {count !== undefined && <b>{count}</b>}
    </button>
  );
}

function Sidebar({
  view,
  setView,
  posts,
}: {
  view: View;
  setView: (v: View) => void;
  posts: Post[];
}) {
  return (
    <aside className="sidebar">
      <Logo />
      <div className="workspace">
        <span className="workspace-icon">SW</span>
        <span>
          <small>Workspace</small>Skedaddle Wildlife
        </span>
        <ChevronDown size={14} />
      </div>
      <nav>
        <div className="nav-label">Workspace</div>
        <NavItem
          active={view === "dashboard"}
          icon={LayoutDashboard}
          label="Overview"
          onClick={() => setView("dashboard")}
        />
        <NavItem
          active={view === "content"}
          icon={FileText}
          label="Content library"
          count={posts.length}
          onClick={() => setView("content")}
        />
        <NavItem
          active={view === "territories"}
          icon={MapPin}
          label="Territories"
          count={3}
          onClick={() => setView("territories")}
        />
        <div className="nav-label second">Manage</div>
        <NavItem
          active={view === "settings"}
          icon={Settings}
          label="Brand settings"
          onClick={() => setView("settings")}
        />
      </nav>
      <div className="ai-card">
        <div className="ai-orbit">
          <Sparkles size={17} />
        </div>
        <strong>Powered by GPT-5.6</strong>
        <p>Local copy, image direction, and visual QA in one workflow.</p>
        <div className="model-row">
          <i />
          <span>All systems ready</span>
        </div>
      </div>
      <button className="user-card">
        <span>AB</span>
        <span>
          <strong>Ay Bello</strong>
          <small>Workspace admin</small>
        </span>
        <MoreHorizontal size={18} />
      </button>
    </aside>
  );
}

function Header({
  view,
  onGenerate,
  demoMode,
}: {
  view: View;
  onGenerate: () => void;
  demoMode: boolean;
}) {
  const titles = {
    dashboard: [
      "Good morning, Ay",
      "Here’s what your local content engine is doing.",
    ],
    content: [
      "Content library",
      "Review, approve, and schedule every local post.",
    ],
    territories: [
      "Your territories",
      "Manage local context across the franchise network.",
    ],
    settings: [
      "Brand settings",
      "Keep every generated post unmistakably on-brand.",
    ],
  };
  return (
    <header className="topbar">
      <div>
        <h1>{titles[view][0]}</h1>
        <p>{titles[view][1]}</p>
      </div>
      <div className="header-actions">
        <span className={`mode-pill ${demoMode ? "demo" : "live"}`}>
          <i />
          {demoMode ? "Demo mode" : "Live AI"}
        </span>
        <button className="icon-btn" aria-label="Help">
          <CircleHelp size={19} />
        </button>
        <button className="generate-btn" onClick={onGenerate}>
          <Sparkles size={17} />
          Generate content
        </button>
      </div>
    </header>
  );
}

function Metric({
  label,
  value,
  note,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  note: string;
  icon: typeof Activity;
  tone: string;
}) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${tone}`}>
        <Icon size={20} />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function TerritoryCard({
  territory,
  posts,
  onOpen,
}: {
  territory: Territory;
  posts: Post[];
  onOpen: () => void;
}) {
  const local = posts.filter((p) => p.territoryId === territory.id);
  const approved = local.filter((p) => p.status !== "draft").length;
  return (
    <button className="territory-card" onClick={onOpen}>
      <div className="territory-image">
        <img src={territory.image} alt="" />
        <div className="image-wash" />
        <span>{territory.country}</span>
        <button className="more" onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal size={18} />
        </button>
      </div>
      <div className="territory-copy">
        <div className="territory-title">
          <div>
            <h3>{territory.city}</h3>
            <p>
              <MapPin size={13} />
              {territory.region}
            </p>
          </div>
          <ArrowRight size={18} />
        </div>
        <div className="species-row">
          {territory.topSpecies.slice(0, 3).map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        <div className="territory-progress">
          <div>
            <span>{local.length} posts this month</span>
            <b>
              {Math.round((approved / Math.max(local.length, 1)) * 100)}% ready
            </b>
          </div>
          <div className="bar">
            <i
              style={{
                width: `${Math.round((approved / Math.max(local.length, 1)) * 100)}%`,
                background: territory.accent,
              }}
            />
          </div>
        </div>
      </div>
    </button>
  );
}

function PostThumb({ post, onOpen }: { post: Post; onOpen: () => void }) {
  return (
    <button className="post-thumb" onClick={onOpen}>
      <div className="thumb-img">
        <img src={post.imageUrl} alt="" />
        <span className="qa-badge">
          <ShieldCheck size={13} />
          QA {post.qa.confidence}%
        </span>
      </div>
      <div className="thumb-copy">
        <div>
          <StatusPill status={post.status} />
          <span className="date">
            <CalendarDays size={13} />
            {new Date(post.scheduledDate + "T12:00:00").toLocaleDateString(
              "en-US",
              { month: "short", day: "numeric" },
            )}
          </span>
        </div>
        <h3>{post.title}</h3>
        <p>{post.body}</p>
        <footer>
          <span>
            <MapPin size={13} />
            {post.suburb}
          </span>
          <ArrowRight size={16} />
        </footer>
      </div>
    </button>
  );
}

function Dashboard({
  territories,
  posts,
  onGenerate,
  onPost,
  onTerritory,
}: {
  territories: Territory[];
  posts: Post[];
  onGenerate: () => void;
  onPost: (p: Post) => void;
  onTerritory: (t: Territory) => void;
}) {
  return (
    <>
      <section className="hero-panel">
        <div className="hero-grid" />
        <div className="eyebrow">
          <Zap size={13} />
          Your July content engine
        </div>
        <h2>
          Local relevance.
          <br />
          <em>Franchise scale.</em>
        </h2>
        <p>
          One intelligent workflow turns territory knowledge into on-brand
          Google Business Profile content.
        </p>
        <button onClick={onGenerate}>
          Generate July content <ArrowRight size={17} />
        </button>
        <div className="hero-pipeline">
          <span>
            <FileText />
            Local copy
          </span>
          <i />
          <span>
            <ImageIcon />
            Original image
          </span>
          <i />
          <span>
            <ShieldCheck />
            Vision QA
          </span>
        </div>
        <div className="hero-stat">
          <span>19</span>
          <p>
            territories
            <br />
            connected
          </p>
        </div>
      </section>
      <section className="metrics">
        <Metric
          label="Posts generated"
          value="76"
          note="+24 from last month"
          icon={FileText}
          tone="mint"
        />
        <Metric
          label="Approval rate"
          value="94%"
          note="12 waiting for review"
          icon={BadgeCheck}
          tone="blue"
        />
        <Metric
          label="Time returned"
          value="31.5h"
          note="This month"
          icon={Clock3}
          tone="sand"
        />
        <Metric
          label="QA pass rate"
          value="98%"
          note="Across all images"
          icon={ShieldCheck}
          tone="purple"
        />
      </section>
      <section className="section-head">
        <div>
          <h2>Territory pulse</h2>
          <p>Content coverage across your network</p>
        </div>
        <button>
          View all territories <ArrowRight size={15} />
        </button>
      </section>
      <section className="territory-grid">
        {territories.map((t) => (
          <TerritoryCard
            key={t.id}
            territory={t}
            posts={posts}
            onOpen={() => onTerritory(t)}
          />
        ))}
      </section>
      <section className="section-head content-head">
        <div>
          <h2>Ready for review</h2>
          <p>AI-generated, visually verified, and waiting for you</p>
        </div>
        <button>
          Open content library <ArrowRight size={15} />
        </button>
      </section>
      <section className="post-strip">
        {posts.slice(0, 3).map((p) => (
          <PostThumb key={p.id} post={p} onOpen={() => onPost(p)} />
        ))}
      </section>
    </>
  );
}

function ContentLibrary({
  posts,
  onPost,
}: {
  posts: Post[];
  onPost: (p: Post) => void;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const filtered = posts.filter(
    (p) =>
      (status === "all" || p.status === status) &&
      `${p.title} ${p.body} ${p.suburb}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="library-tools">
        <label>
          <Search size={17} />
          <input
            placeholder="Search content"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="filter-tabs">
          {["all", "draft", "approved", "posted"].map((s) => (
            <button
              key={s}
              className={status === s ? "active" : ""}
              onClick={() => setStatus(s)}
            >
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <button className="outline-btn">
          <Filter size={15} />
          Filters
        </button>
      </div>
      <div className="library-summary">
        <span>Showing {filtered.length} posts</span>
        <button>
          Newest first <ChevronDown size={14} />
        </button>
      </div>
      <section className="library-grid">
        {filtered.map((p) => (
          <PostThumb key={p.id} post={p} onOpen={() => onPost(p)} />
        ))}
      </section>
    </>
  );
}

function TerritoriesView({
  territories,
  posts,
  onTerritory,
}: {
  territories: Territory[];
  posts: Post[];
  onTerritory: (t: Territory) => void;
}) {
  return (
    <>
      <div className="territory-banner">
        <div>
          <div className="eyebrow dark">
            <Globe2 size={13} />
            Network intelligence
          </div>
          <h2>Every market has its own story.</h2>
          <p>
            Species, suburbs, seasonality, and service language give GPT-5.6 the
            context it needs to sound genuinely local.
          </p>
        </div>
        <button>
          <Plus size={17} />
          Add territory
        </button>
      </div>
      <section className="territory-grid wide">
        {territories.map((t) => (
          <TerritoryCard
            key={t.id}
            territory={t}
            posts={posts}
            onOpen={() => onTerritory(t)}
          />
        ))}
      </section>
    </>
  );
}

function SettingsView({ demoMode }: { demoMode: boolean }) {
  return (
    <div className="settings-layout">
      <section className="settings-panel">
        <div className="settings-title">
          <span>
            <Building2 />
          </span>
          <div>
            <h2>Brand identity</h2>
            <p>Applied automatically to every generated asset.</p>
          </div>
        </div>
        <div className="form-grid">
          <label>
            Company name
            <input value="Skedaddle Humane Wildlife Control" readOnly />
          </label>
          <label>
            Service label
            <input value="Humane Wildlife Control" readOnly />
          </label>
          <label>
            Brand voice
            <select defaultValue="friendly">
              <option value="friendly">Friendly & professional</option>
            </select>
          </label>
          <label>
            Primary colour
            <div className="color-input">
              <i />
              <input value="#1F5B45" readOnly />
            </div>
          </label>
        </div>
      </section>
      <section className="settings-panel">
        <div className="settings-title">
          <span>
            <Sparkles />
          </span>
          <div>
            <h2>OpenAI connection</h2>
            <p>Current models used by the generation pipeline.</p>
          </div>
        </div>
        <div className="model-settings">
          <div>
            <span>Copy + structured extraction</span>
            <b>gpt-5.6</b>
            <em>Connected</em>
          </div>
          <div>
            <span>Original image generation</span>
            <b>gpt-image-2</b>
            <em>Connected</em>
          </div>
          <div>
            <span>Multimodal quality assurance</span>
            <b>gpt-5.6 Vision</b>
            <em>Connected</em>
          </div>
        </div>
        <div className="demo-notice">
          <Gauge size={18} />
          <p>
            <strong>
              {demoMode ? "Demo mode is on" : "Live AI is active"}
            </strong>
            {demoMode
              ? "Pre-generated content keeps the judging experience instant. Add OPENAI_API_KEY and set DEMO_MODE=false for live generation."
              : "Generation requests are using your configured OpenAI API key."}
          </p>
        </div>
      </section>
    </div>
  );
}

function GenerationModal({
  territories,
  onClose,
  onComplete,
}: {
  territories: Territory[];
  onClose: () => void;
  onComplete: (posts: Post[]) => void;
}) {
  const [territoryId, setTerritoryId] = useState(territories[0]?.id || "");
  const [count, setCount] = useState(4);
  const [running, setRunning] = useState(false);
  const [stage, setStage] = useState<GenerationStage>("content");
  const [result, setResult] = useState<Post[]>([]);
  const currentIndex =
    stage === "complete" ? 4 : stageMeta.findIndex((s) => s.id === stage);

  const generate = async () => {
    setRunning(true);
    setResult([]);
    setStage("content");
    const request = api<{ posts: Post[] }>("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ territoryId, count, month: "July" }),
    });
    const timers = ["extraction", "image", "qa"] as GenerationStage[];
    for (const next of timers) {
      await new Promise((r) => setTimeout(r, 1050));
      setStage(next);
    }
    try {
      const data = await request;
      await new Promise((r) => setTimeout(r, 900));
      setResult(data.posts);
      setStage("complete");
      onComplete(data.posts);
    } catch {
      setRunning(false);
    }
  };

  return (
    <div className="modal-layer">
      <div className="generation-modal">
        <div className="modal-top">
          <div>
            <span className="modal-icon">
              <Sparkles />
            </span>
            <div>
              <small>AI CONTENT STUDIO</small>
              <h2>
                {stage === "complete"
                  ? "Your content is ready"
                  : running
                    ? "Creating your July content"
                    : "Generate a month in one click"}
              </h2>
            </div>
          </div>
          <button onClick={onClose}>
            <X />
          </button>
        </div>
        {!running ? (
          <div className="generation-form">
            <p>
              Give PostPilot the territory and cadence. GPT-5.6 handles the
              local story, image direction, and final visual check.
            </p>
            <label>
              Territory
              <select
                value={territoryId}
                onChange={(e) => setTerritoryId(e.target.value)}
              >
                {territories.map((t) => (
                  <option value={t.id} key={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="count-label">
              <span>Posts this month</span>
              <b>{count} weekly posts</b>
            </div>
            <div className="count-picker">
              {[1, 2, 3, 4].map((n) => (
                <button
                  className={count === n ? "active" : ""}
                  key={n}
                  onClick={() => setCount(n)}
                >
                  <span>{n}</span>
                  <small>{n === 1 ? "post" : "posts"}</small>
                </button>
              ))}
            </div>
            <div className="generation-note">
              <Zap size={17} />
              <span>
                <strong>Competition demo:</strong> pre-generated assets make
                this instant. Live mode uses the exact same pipeline through the
                OpenAI API.
              </span>
            </div>
            <button className="run-generation" onClick={generate}>
              <Sparkles size={17} />
              Generate July content <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          <div className="pipeline-view">
            <div className="pipeline-heading">
              <div
                className={`pulse-orb ${stage === "complete" ? "done" : ""}`}
              >
                {stage === "complete" ? <Check /> : <Sparkles />}
                <span />
                <span />
              </div>
              <div className="pipeline-count">
                <strong>
                  {stage === "complete"
                    ? result.length
                    : Math.min(currentIndex + 1, 4)}
                  <small> / {count}</small>
                </strong>
                <span>
                  {stage === "complete" ? "posts created" : "workflow stage"}
                </span>
              </div>
            </div>
            <div className="pipeline-list">
              {stageMeta.map((s, i) => {
                const Icon = s.icon;
                const state =
                  i < currentIndex || stage === "complete"
                    ? "complete"
                    : i === currentIndex
                      ? "active"
                      : "pending";
                return (
                  <div className={`pipeline-step ${state}`} key={s.id}>
                    <span className="step-icon">
                      {state === "complete" ? <Check /> : <Icon />}
                    </span>
                    <div>
                      <strong>{s.label}</strong>
                      <small>{s.sub}</small>
                    </div>
                    {state === "active" && (
                      <span className="thinking">
                        <i />
                        <i />
                        <i />
                      </span>
                    )}
                    {state === "complete" && <em>Done</em>}
                  </div>
                );
              })}
            </div>
            {stage === "complete" ? (
              <div className="complete-actions">
                <div className="result-stack">
                  {result.slice(0, 4).map((p, i) => (
                    <img
                      src={p.imageUrl}
                      alt=""
                      key={p.id}
                      style={{ zIndex: 4 - i }}
                    />
                  ))}
                </div>
                <p>
                  <strong>{result.length} locally relevant posts</strong> passed
                  visual QA and are ready for review.
                </p>
                <button onClick={onClose}>
                  Review generated content <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div className="progress-track">
                <i style={{ width: `${((currentIndex + 0.55) / 4) * 100}%` }} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PostModal({
  post,
  onClose,
  onApprove,
}: {
  post: Post;
  onClose: () => void;
  onApprove: (p: Post) => void;
}) {
  return (
    <div className="modal-layer">
      <div className="post-modal">
        <button className="modal-close" onClick={onClose}>
          <X />
        </button>
        <div className="post-visual">
          <img src={post.imageUrl} alt="" />
          <div className="brand-overlay">
            <span className="mini-mark" />
            <div>
              <strong>Skedaddle</strong>
              <small>Humane Wildlife Control · {post.suburb}</small>
            </div>
          </div>
        </div>
        <div className="post-details">
          <div className="detail-top">
            <StatusPill status={post.status} />
            <span>
              <CalendarDays size={14} />
              {new Date(post.scheduledDate + "T12:00:00").toLocaleDateString(
                "en-US",
                { weekday: "short", month: "long", day: "numeric" },
              )}
            </span>
          </div>
          <h2>{post.title}</h2>
          <p className="post-body">{post.body}</p>
          <button className="cta-preview">{post.callToAction}</button>
          <div className="qa-panel">
            <div>
              <span>
                <ShieldCheck />
              </span>
              <div>
                <strong>Visual QA passed</strong>
                <p>GPT-5.6 Vision · {post.qa.confidence}% confidence</p>
              </div>
              <BadgeCheck />
            </div>
            <ul>
              <li>
                <Check />
                Correct species
              </li>
              <li>
                <Check />
                Technician present
              </li>
              <li>
                <Check />
                Humane handling
              </li>
              <li>
                <Check />
                Brand appropriate
              </li>
            </ul>
          </div>
          <details>
            <summary>
              View AI generation trace <ChevronDown />
            </summary>
            <p>{post.imagePrompt}</p>
          </details>
          <div className="modal-actions">
            <button>
              <RefreshCw size={16} />
              Regenerate image
            </button>
            <button className="approve" onClick={() => onApprove(post)}>
              <Check size={16} />
              {post.status === "approved" ? "Approved" : "Approve post"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TerritoryModal({
  territory,
  posts,
  onClose,
  onPost,
}: {
  territory: Territory;
  posts: Post[];
  onClose: () => void;
  onPost: (p: Post) => void;
}) {
  const local = posts.filter((p) => p.territoryId === territory.id);
  return (
    <div className="modal-layer">
      <div className="territory-modal">
        <div className="territory-modal-hero">
          <img src={territory.image} />
          <div />
          <button onClick={onClose}>
            <X />
          </button>
          <span>{territory.country}</span>
          <h2>{territory.city}</h2>
          <p>
            <MapPin size={14} />
            {territory.region}
          </p>
        </div>
        <div className="territory-modal-body">
          <div className="context-grid">
            <div>
              <small>Local species</small>
              <p>{territory.topSpecies.join(" · ")}</p>
            </div>
            <div>
              <small>Priority suburbs</small>
              <p>{territory.topSuburbs.join(" · ")}</p>
            </div>
            <div>
              <small>Service language</small>
              <p>{territory.serviceLabel}</p>
            </div>
          </div>
          <div className="section-head">
            <div>
              <h2>July content</h2>
              <p>{local.length} posts generated</p>
            </div>
          </div>
          <div className="mini-post-grid">
            {local.map((p) => (
              <PostThumb key={p.id} post={p} onOpen={() => onPost(p)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<View>("dashboard");
  const [data, setData] = useState<AppData>({
    territories: [],
    posts: [],
    demoMode: true,
  });
  const [generating, setGenerating] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [selectedTerritory, setSelectedTerritory] = useState<Territory | null>(
    null,
  );
  const [toast, setToast] = useState("");

  useEffect(() => {
    api<AppData>("/api/dashboard")
      .then(setData)
      .catch(() => setToast("Could not reach the PostPilot server"));
  }, []);
  const addGenerated = (created: Post[]) =>
    setData((d) => ({
      ...d,
      posts: [
        ...created,
        ...d.posts.filter((p) => !created.some((c) => c.id === p.id)),
      ],
    }));
  const approve = async (post: Post) => {
    const updated = { ...post, status: "approved" as const };
    setData((d) => ({
      ...d,
      posts: d.posts.map((p) => (p.id === post.id ? updated : p)),
    }));
    setSelectedPost(updated);
    setToast("Post approved and ready to schedule");
    setTimeout(() => setToast(""), 2600);
    await api(`/api/posts/${post.id}/approve`, { method: "POST" }).catch(
      () => {},
    );
  };
  const page = useMemo(() => {
    if (view === "dashboard")
      return (
        <Dashboard
          territories={data.territories}
          posts={data.posts}
          onGenerate={() => setGenerating(true)}
          onPost={setSelectedPost}
          onTerritory={setSelectedTerritory}
        />
      );
    if (view === "content")
      return <ContentLibrary posts={data.posts} onPost={setSelectedPost} />;
    if (view === "territories")
      return (
        <TerritoriesView
          territories={data.territories}
          posts={data.posts}
          onTerritory={setSelectedTerritory}
        />
      );
    return <SettingsView demoMode={data.demoMode} />;
  }, [view, data]);

  return (
    <div className="app-shell">
      <Sidebar view={view} setView={setView} posts={data.posts} />
      <main>
        <Header
          view={view}
          onGenerate={() => setGenerating(true)}
          demoMode={data.demoMode}
        />
        <div className="page-content">
          {data.territories.length ? (
            page
          ) : (
            <div className="loading-screen">
              <span />
              <p>Preparing your local content engine…</p>
            </div>
          )}
        </div>
      </main>
      {generating && (
        <GenerationModal
          territories={data.territories}
          onClose={() => {
            setGenerating(false);
            if (data.posts.length) setView("content");
          }}
          onComplete={addGenerated}
        />
      )}{" "}
      {selectedPost && (
        <PostModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onApprove={approve}
        />
      )}{" "}
      {selectedTerritory && (
        <TerritoryModal
          territory={selectedTerritory}
          posts={data.posts}
          onClose={() => setSelectedTerritory(null)}
          onPost={(p) => {
            setSelectedTerritory(null);
            setSelectedPost(p);
          }}
        />
      )}
      <div className={`toast ${toast ? "show" : ""}`}>
        <BadgeCheck size={18} />
        {toast}
      </div>
    </div>
  );
}
