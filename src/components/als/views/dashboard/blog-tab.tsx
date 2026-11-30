"use client";

// Blog: write, schedule and publish articles (CLAUDE.md sections 6 and 10).
// Staff can read and preview, managers write and publish, only the owner deletes.
// The body is Markdown, edited in a rich text editor (MDXEditor) or as plain
// Markdown, and previewed with the same renderer as the public article.

import "@mdxeditor/editor/style.css";
import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useStaff } from "@/lib/als/store";
import { api } from "@/lib/als/api";
// Types only: src/lib/als/posts.ts imports the database client, so its values
// cannot be bundled into this browser component.
import { POST_CATEGORIES, readingMinutes, type PostDTO } from "@/lib/als/posts-shared";
import PostBody from "@/components/site/post-body";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";

const CATEGORIES = POST_CATEGORIES;

type Status = "DRAFT" | "SCHEDULED" | "PUBLISHED";
type Filter = "ALL" | Status;

type FormState = {
  title: string; slug: string; excerpt: string; body: string; coverUrl: string; coverAlt: string;
  category: string; tags: string; author: string; seoTitle: string; seoDescription: string;
  status: Status; publishAt: string;
};

// The form and the last saved copy live together so the rich text editor's
// first clean-up of the Markdown can update both at once (not an unsaved edit).
type EditorState = { form: FormState; saved: FormState };

const DEFAULT_AUTHOR = "Aquatic Link Solutions";
const ALT_MESSAGE = "Add a short description of the cover photo (alt text). It is read aloud to people who cannot see it.";
const PHOTO_HELP = "Photos: upload to the site's public/blog folder for now. Uploads from this screen arrive when file storage is set up.";
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const TRIGGER = "h-11 w-full rounded bg-white data-[size=default]:h-11";
const FIELD = "h-11 rounded bg-white";
const PRIMARY = "min-h-11 rounded bg-action px-5 font-semibold text-white hover:bg-action-hover";
const COLS = "md:grid-cols-[minmax(0,2.4fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto]";

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "DRAFT", label: "Draft" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "PUBLISHED", label: "Published" },
];

const STOP_WORDS = new Set([
  "about", "after", "also", "been", "before", "best", "does", "each", "from", "have", "here", "into", "make", "more",
  "most", "much", "only", "over", "some", "than", "that", "their", "them", "then", "there", "these", "they", "this",
  "what", "when", "where", "which", "while", "with", "your", "yours", "will", "should", "could", "would", "every",
]);

// ---------- helpers ----------

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function dateTimeText(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Accra",
  });
}

function dateText(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra" });
}

// ISO time to the value a datetime-local input expects, in this browser's time zone
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function nowLocalInput(): string {
  return toLocalInput(new Date().toISOString());
}

/** What readers see now: a scheduled post whose time has passed is live. */
function liveState(p: { status: string; publishAt: string | null }): Status {
  if (p.status === "DRAFT") return "DRAFT";
  if (p.publishAt && new Date(p.publishAt).getTime() > Date.now()) return "SCHEDULED";
  return "PUBLISHED";
}

function statusLabel(p: { status: string; publishAt: string | null }): string {
  const s = liveState(p);
  if (s === "DRAFT") return "Draft";
  if (s === "SCHEDULED") return `Scheduled for ${dateTimeText(p.publishAt)}`;
  return `Published ${dateText(p.publishAt)}`;
}

function statusClass(p: { status: string; publishAt: string | null }): string {
  const s = liveState(p);
  return s === "PUBLISHED" ? "text-volta" : s === "SCHEDULED" ? "text-sea" : "text-ink-muted";
}

function emptyForm(): FormState {
  return {
    title: "", slug: "", excerpt: "", body: "", coverUrl: "", coverAlt: "", category: CATEGORIES[0], tags: "",
    author: DEFAULT_AUTHOR, seoTitle: "", seoDescription: "", status: "DRAFT", publishAt: "",
  };
}

function toForm(p: PostDTO): FormState {
  return {
    title: p.title, slug: p.slug, excerpt: p.excerpt, body: p.body, coverUrl: p.coverUrl ?? "", coverAlt: p.coverAlt ?? "",
    category: p.category, tags: p.tags.join(", "), author: p.author, seoTitle: p.seoTitle ?? "",
    seoDescription: p.seoDescription ?? "", status: liveState(p), publishAt: toLocalInput(p.publishAt),
  };
}

function tagList(s: string): string[] {
  return s.split(",").map((t) => t.trim()).filter(Boolean);
}

function checkForm(f: FormState): string {
  const title = f.title.trim();
  if (title.length < 3) return "Enter a title of at least 3 characters.";
  if (title.length > 140) return "The title is too long (140 characters at most).";
  if (f.slug.trim() && !SLUG_RE.test(f.slug.trim())) return "The web address can use only lowercase letters, numbers and hyphens.";
  const excerpt = f.excerpt.trim().length;
  if (excerpt < 20 || excerpt > 240) return "The summary must be 20 to 240 characters. A one or two sentence summary for lists and Google results.";
  if (!f.body.trim()) return "Write the post before saving.";
  if (!(CATEGORIES as readonly string[]).includes(f.category)) return "Choose a category.";
  if (tagList(f.tags).length > 8) return "Use 8 tags at most.";
  if (f.author.trim().length > 80) return "The author name is too long (80 characters at most).";
  if (f.coverUrl.trim() && !/^(https:\/\/|\/)/.test(f.coverUrl.trim())) return "The cover photo address must start with / or https://, for example /blog/cage-farming-volta.jpg.";
  if (f.coverUrl.trim() && !f.coverAlt.trim()) return ALT_MESSAGE;
  if (f.seoTitle.trim().length > 65) return "The search title is too long (65 characters at most).";
  if (f.seoDescription.trim().length > 160) return "The search description is too long (160 characters at most).";
  if (f.status === "SCHEDULED") {
    if (!f.publishAt || new Date(f.publishAt).getTime() <= Date.now()) return "Choose a future date and time to schedule the post.";
  }
  return "";
}

function toBody(f: FormState, editing: PostDTO | null) {
  let publishAt: string | null = null;
  if (f.status === "SCHEDULED" && f.publishAt) publishAt = new Date(f.publishAt).toISOString();
  // A post that is already live keeps its original date; otherwise the server uses now.
  if (f.status === "PUBLISHED" && editing && liveState(editing) === "PUBLISHED") publishAt = editing.publishAt;
  return {
    title: f.title.trim(),
    slug: f.slug.trim(),
    excerpt: f.excerpt.trim(),
    body: f.body,
    coverUrl: f.coverUrl.trim() || null,
    coverAlt: f.coverAlt.trim() || null,
    category: f.category,
    tags: tagList(f.tags),
    author: f.author.trim() || DEFAULT_AUTHOR,
    seoTitle: f.seoTitle.trim() || null,
    seoDescription: f.seoDescription.trim() || null,
    status: f.status,
    publishAt,
  };
}

// SEO hints: shown as warnings, never block saving.
function seoHints(f: FormState): string[] {
  const hints: string[] = [];
  if (f.body.trim() && !/^##\s+\S/m.test(f.body)) {
    hints.push("The post has no subheadings (Heading 2). Subheadings help readers scan and help Google understand the post.");
  }
  const excerpt = f.excerpt.toLowerCase();
  const keyWords = Array.from(
    new Set(f.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP_WORDS.has(w)))
  );
  if (excerpt.trim() && keyWords.length > 0) {
    const found = keyWords.some((w) => excerpt.includes(w) || (w.endsWith("s") && excerpt.includes(w.slice(0, -1))));
    if (!found) {
      hints.push(`The summary does not use a key word from the title, such as "${keyWords.slice(0, 3).join('", "')}". Google often shows the summary in results.`);
    }
  }
  return hints;
}

// ---------- rich text editor (MDXEditor, browser only) ----------

type RichProps = {
  markdown: string;
  onChange: (markdown: string, initialNormalize: boolean) => void;
  onError: (message: string) => void;
  labelId: string;
  describedBy: string;
};

const RichEditor = dynamic<RichProps>(
  async () => {
    const m = await import("@mdxeditor/editor");
    function Rich({ markdown, onChange, onError, labelId, describedBy }: RichProps) {
      const wrapRef = useRef<HTMLDivElement>(null);
      const plugins = useMemo(
        () => [
          m.headingsPlugin({ allowedHeadingLevels: [2, 3] }),
          m.listsPlugin(),
          m.quotePlugin(),
          m.linkPlugin(),
          m.linkDialogPlugin(),
          m.imagePlugin({ disableImageResize: true }),
          m.thematicBreakPlugin(),
          m.markdownShortcutPlugin(),
          m.toolbarPlugin({
            toolbarContents: () => (
              <>
                <m.UndoRedo />
                <m.Separator />
                <m.BoldItalicUnderlineToggles />
                <m.Separator />
                <m.BlockTypeSelect />
                <m.ListsToggle />
                <m.Separator />
                <m.CreateLink />
                <m.InsertImage />
                <m.InsertThematicBreak />
              </>
            ),
          }),
        ],
        []
      );

      // Give the editable area its visible label and hint for screen readers.
      useEffect(() => {
        const el = wrapRef.current?.querySelector<HTMLElement>("[contenteditable='true']");
        if (!el) return;
        el.setAttribute("aria-labelledby", labelId);
        el.setAttribute("aria-describedby", describedBy);
        el.setAttribute("aria-multiline", "true");
        el.setAttribute("role", "textbox");
      });

      return (
        <div ref={wrapRef} className="rounded border border-line bg-white">
          <m.MDXEditor
            markdown={markdown}
            onChange={onChange}
            onError={(p) => onError(p.error)}
            plugins={plugins}
            contentEditableClassName={[
              "min-h-[24rem] px-4 py-3 text-base leading-relaxed text-ink outline-none",
              "[&_h2]:mt-6 [&_h2]:text-left [&_h2]:text-2xl [&_h2]:text-volta",
              "[&_h3]:mt-5 [&_h3]:text-xl [&_h3]:text-volta",
              "[&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6",
              "[&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-sea [&_blockquote]:pl-4",
              "[&_a]:text-volta [&_a]:underline [&_img]:max-w-full [&_img]:rounded [&_hr]:my-6 [&_hr]:border-line",
            ].join(" ")}
          />
        </div>
      );
    }
    return Rich;
  },
  {
    ssr: false,
    loading: ({ error }) =>
      error ? (
        <p role="alert" className="rounded border border-line bg-paper px-4 py-3 text-sm text-gold-ink">
          The rich text editor could not load. Choose Markdown above to keep writing.
        </p>
      ) : (
        <div role="status" className="flex min-h-[24rem] items-center justify-center rounded border border-line bg-paper text-sm text-ink-muted">
          Loading the editor
        </div>
      ),
  }
);

class EditorBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// ---------- preview ----------

function PostPreview({ f }: { f: FormState }) {
  const when = f.status === "SCHEDULED" && f.publishAt ? new Date(f.publishAt).toISOString() : new Date().toISOString();
  return (
    <article aria-label="Preview of the article" className="rounded border border-line bg-background px-4 py-8 sm:px-8 sm:py-12">
      <p className="text-center text-sm text-ink-muted">Blog / {f.category}</p>
      <h2 className="mx-auto mt-4 max-w-3xl text-4xl leading-[1.1] text-volta sm:text-5xl">{f.title.trim() || "Untitled post"}</h2>
      {f.excerpt.trim() && <p className="mx-auto mt-5 max-w-2xl text-center text-xl leading-relaxed text-ink-muted">{f.excerpt.trim()}</p>}
      <p className="mt-5 text-center text-base text-ink-muted">
        {f.author.trim() || DEFAULT_AUTHOR} · {dateText(when)} · {readingMinutes(f.body)} min read
      </p>
      {f.coverUrl.trim() && (
        <figure className="mx-auto mt-8 max-w-5xl">
          <img src={f.coverUrl.trim()} alt={f.coverAlt.trim()} className="aspect-[4/3] w-full rounded bg-paper object-cover sm:aspect-[16/9]" />
        </figure>
      )}
      <div className="mx-auto mt-10 max-w-[42rem]">
        {f.body.trim() ? <PostBody markdown={f.body} /> : <p className="text-ink-muted">The body is empty.</p>}
      </div>
      {f.tags.trim() && <p className="mx-auto mt-10 max-w-[42rem] text-sm text-ink-muted">Tags: {tagList(f.tags).join(", ")}</p>}
    </article>
  );
}

function SearchPreview({ f }: { f: FormState }) {
  const slug = f.slug.trim() || slugify(f.title) || "your-post";
  return (
    <div className="rounded border border-line bg-white px-4 py-3" aria-label="How the post may look in Google results">
      <p className="truncate font-mono text-xs text-ink-muted">/blog/{slug}</p>
      <p className="mt-1 text-lg leading-snug text-sea">{f.seoTitle.trim() || f.title.trim() || "Post title"}</p>
      <p className="mt-1 text-sm leading-relaxed text-ink">{f.seoDescription.trim() || f.excerpt.trim() || "The summary appears here."}</p>
    </div>
  );
}

function Count({ id, value, max, min }: { id: string; value: string; max: number; min?: number }) {
  const n = value.trim().length;
  const over = n > max;
  const under = min !== undefined && n > 0 && n < min;
  return (
    <p id={id} className={`tnum text-xs ${over ? "font-medium text-red-800" : under ? "text-gold-ink" : "text-ink-muted"}`}>
      {n} of {max} characters{min !== undefined ? `, at least ${min}` : ""}
      {over ? ". Too long." : under ? ". Too short." : ""}
    </p>
  );
}

// ---------- editor panel ----------

function EditorPanel({
  editing, state, setState, readOnly, saving, formError, onSave, onClose, editorSession,
}: {
  editing: PostDTO | null;
  state: EditorState;
  setState: (fn: (s: EditorState) => EditorState) => void;
  readOnly: boolean;
  saving: boolean;
  formError: string;
  onSave: () => void;
  onClose: () => void;
  editorSession: number;
}) {
  const f = state.form;
  const [view, setView] = useState<"edit" | "preview">(readOnly ? "preview" : "edit");
  const [mode, setMode] = useState<"rich" | "markdown">("rich");
  const [richNote, setRichNote] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { headingRef.current?.focus(); }, []);

  const set = (patch: Partial<FormState>) => setState((s) => ({ ...s, form: { ...s.form, ...patch } }));
  const field = (k: keyof FormState) => (e: { target: { value: string } }) => set({ [k]: e.target.value } as Partial<FormState>);

  const onRichChange = useCallback(
    (md: string, initialNormalize: boolean) => {
      setState((s) => {
        const saved = initialNormalize && s.form.body === s.saved.body ? { ...s.saved, body: md } : s.saved;
        return { form: { ...s.form, body: md }, saved };
      });
    },
    [setState]
  );

  const onRichError = useCallback((msg: string) => {
    setRichNote(`Part of this post could not be shown in the rich text editor (${msg}). Choose Markdown to edit it as plain text.`);
  }, []);

  const hints = seoHints(f);
  const slugShown = f.slug.trim() || slugify(f.title) || "";
  const altMissing = f.coverUrl.trim() !== "" && f.coverAlt.trim() === "";
  const live = editing ? liveState(editing) : "DRAFT";
  const savedLive = editing && live === "PUBLISHED";

  const toggle = (active: boolean) =>
    `min-h-11 rounded border px-4 text-sm font-semibold ${active ? "border-volta bg-volta text-white" : "border-line bg-white text-volta hover:bg-paper"}`;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <h2 ref={headingRef} tabIndex={-1} className="text-left text-2xl text-volta outline-none">
          {readOnly ? "Preview post" : editing ? "Edit post" : "New post"}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {!readOnly && (
            <div className="flex gap-1" role="group" aria-label="Editor view">
              <button type="button" className={toggle(view === "edit")} aria-pressed={view === "edit"} onClick={() => setView("edit")}>Edit</button>
              <button type="button" className={toggle(view === "preview")} aria-pressed={view === "preview"} onClick={() => setView("preview")}>Preview</button>
            </div>
          )}
          <Button type="button" variant="outline" className="min-h-11 rounded border-line" onClick={onClose} disabled={saving}>Close</Button>
          {!readOnly && (
            <Button type="button" className={PRIMARY} onClick={onSave} disabled={saving}>{saving ? "Saving" : "Save"}</Button>
          )}
        </div>
      </div>

      {editing && (
        <p className="mb-4 text-sm text-ink">
          <span className={`font-semibold ${statusClass(editing)}`}>{statusLabel(editing)}</span>
          <span className="text-ink-muted"> · last saved {dateTimeText(editing.updatedAt)}</span>
          {savedLive && (
            <>
              {" · "}
              <a href={`/blog/${editing.slug}`} target="_blank" rel="noreferrer" className="font-semibold text-volta underline decoration-action decoration-2 underline-offset-4">
                View on the site<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          )}
        </p>
      )}

      {formError && <p role="alert" className="mb-4 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{formError}</p>}

      {view === "preview" ? (
        <PostPreview f={f} />
      ) : (
        <form
          noValidate
          onSubmit={(e: FormEvent) => { e.preventDefault(); onSave(); }}
          className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]"
        >
          <div className="min-w-0 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="post-title">Title</Label>
              <Input id="post-title" required className={`${FIELD} text-lg`} value={f.title} onChange={field("title")} maxLength={140} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="post-slug">Web address (optional)</Label>
              <Input id="post-slug" className={`${FIELD} font-mono text-sm`} value={f.slug} onChange={field("slug")} aria-describedby="post-slug-hint" placeholder={slugify(f.title)} />
              <p id="post-slug-hint" className="text-xs text-ink-muted">
                The post lives at <span className="font-mono text-ink">/blog/{slugShown || "..."}</span>. Made from the title if left empty.
                {savedLive ? " Changing it breaks links people have already shared." : ""}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="post-excerpt">Summary</Label>
              <Textarea id="post-excerpt" rows={3} className="rounded bg-white" value={f.excerpt} onChange={field("excerpt")} aria-describedby="post-excerpt-hint post-excerpt-count" />
              <p id="post-excerpt-hint" className="text-xs text-ink-muted">A one or two sentence summary for lists and Google results.</p>
              <Count id="post-excerpt-count" value={f.excerpt} max={240} min={20} />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <span id="post-body-label" className="text-sm font-medium leading-none">Body</span>
                <div className="flex gap-1" role="group" aria-label="Body editor">
                  <button type="button" className={toggle(mode === "rich")} aria-pressed={mode === "rich"} onClick={() => setMode("rich")}>Rich text</button>
                  <button type="button" className={toggle(mode === "markdown")} aria-pressed={mode === "markdown"} onClick={() => setMode("markdown")}>Markdown</button>
                </div>
              </div>
              <p id="post-body-hint" className="text-xs text-ink-muted">
                Use Heading 2 for sections and Heading 3 inside them. The title is the page heading. {PHOTO_HELP} Then insert the image with its address, for example /blog/cage-farming-volta.jpg, and a description.
              </p>
              {richNote && mode === "rich" && <p role="status" className="text-sm text-gold-ink">{richNote}</p>}

              {mode === "rich" ? (
                <EditorBoundary
                  key={`rich-${editorSession}`}
                  onFail={() => {
                    setMode("markdown");
                    setRichNote("");
                    toast({ title: "Switched to Markdown", description: "The rich text editor could not start, so the body is shown as plain Markdown." });
                  }}
                >
                  <RichEditor markdown={f.body} onChange={onRichChange} onError={onRichError} labelId="post-body-label" describedBy="post-body-hint" />
                </EditorBoundary>
              ) : (
                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px]">
                  <Textarea
                    id="post-body-md"
                    aria-labelledby="post-body-label"
                    aria-describedby="post-body-hint post-md-help"
                    rows={22}
                    spellCheck
                    className="min-h-[30rem] rounded bg-white font-mono text-sm leading-relaxed"
                    value={f.body}
                    onChange={field("body")}
                  />
                  <div id="post-md-help" className="rounded border border-line bg-paper p-3 text-xs leading-relaxed text-ink">
                    <p className="font-semibold text-volta">Markdown in brief</p>
                    <dl className="mt-2 space-y-1.5 font-mono">
                      <div><dt className="inline">## Section</dt><dd className="inline font-sans text-ink-muted"> heading 2</dd></div>
                      <div><dt className="inline">### Part</dt><dd className="inline font-sans text-ink-muted"> heading 3</dd></div>
                      <div><dt className="inline">**bold**</dt><dd className="inline font-sans text-ink-muted"> bold</dd></div>
                      <div><dt className="inline">*italic*</dt><dd className="inline font-sans text-ink-muted"> italic</dd></div>
                      <div><dt className="inline">- item</dt><dd className="inline font-sans text-ink-muted"> list</dd></div>
                      <div><dt className="inline">1. step</dt><dd className="inline font-sans text-ink-muted"> numbered list</dd></div>
                      <div><dt className="inline">&gt; quote</dt><dd className="inline font-sans text-ink-muted"> quotation</dd></div>
                      <div><dt className="inline">[text](/training)</dt><dd className="inline font-sans text-ink-muted"> link</dd></div>
                      <div><dt>![description](/blog/photo.jpg &quot;Caption&quot;)</dt><dd className="font-sans text-ink-muted">photo with caption</dd></div>
                      <div><dt className="inline">---</dt><dd className="inline font-sans text-ink-muted"> divider</dd></div>
                    </dl>
                  </div>
                </div>
              )}
            </div>

            {hints.length > 0 && (
              <div className="rounded border border-line bg-paper px-4 py-3">
                <p className="text-sm font-semibold text-gold-ink">Search hints (you can still save)</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gold-ink">
                  {hints.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-5">
            <fieldset className="space-y-3 rounded border border-line bg-white p-4">
              <legend className="px-1 text-sm font-semibold text-volta">Publishing</legend>
              <div className="space-y-1.5">
                <Label htmlFor="post-status">Status</Label>
                <Select
                  value={f.status}
                  onValueChange={(v) => set({ status: v as Status, publishAt: v === "SCHEDULED" && (!f.publishAt || new Date(f.publishAt).getTime() <= Date.now()) ? "" : f.publishAt })}
                >
                  <SelectTrigger id="post-status" className={TRIGGER}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {f.status === "SCHEDULED" && (
                <div className="space-y-1.5">
                  <Label htmlFor="post-when">Publish on</Label>
                  <Input
                    id="post-when"
                    type="datetime-local"
                    required
                    min={nowLocalInput()}
                    className={`${FIELD} tnum`}
                    value={f.publishAt}
                    onChange={field("publishAt")}
                    aria-describedby="post-when-hint"
                    aria-invalid={!!f.publishAt && new Date(f.publishAt).getTime() <= Date.now()}
                  />
                  <p id="post-when-hint" className="text-xs text-ink-muted">Your device&apos;s local time. Ghana time is GMT.</p>
                </div>
              )}
              <p className="text-xs text-ink-muted">
                {f.status === "DRAFT" && "Only ALS staff can see a draft."}
                {f.status === "SCHEDULED" && "The post appears on the blog at this time."}
                {f.status === "PUBLISHED" && (savedLive ? `Live since ${dateText(editing?.publishAt ?? null)}. The date stays the same when you save edits.` : "The post goes live as soon as you save.")}
              </p>
            </fieldset>

            <div className="space-y-1.5">
              <Label htmlFor="post-category">Category</Label>
              <Select value={f.category} onValueChange={(v) => set({ category: v })}>
                <SelectTrigger id="post-category" className={TRIGGER}><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="post-tags">Tags (optional)</Label>
              <Input id="post-tags" className={FIELD} value={f.tags} onChange={field("tags")} aria-describedby="post-tags-hint" />
              <p id="post-tags-hint" className={`text-xs ${tagList(f.tags).length > 8 ? "font-medium text-red-800" : "text-ink-muted"}`}>
                Separate with commas, 8 at most. For example: tilapia, feeding, ponds.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="post-author">Author</Label>
              <Input id="post-author" className={FIELD} value={f.author} onChange={field("author")} maxLength={80} />
            </div>

            <fieldset className="space-y-3 rounded border border-line bg-white p-4">
              <legend className="px-1 text-sm font-semibold text-volta">Cover photo (optional)</legend>
              <div className="space-y-1.5">
                <Label htmlFor="post-cover">Photo address</Label>
                <Input id="post-cover" className={`${FIELD} font-mono text-sm`} value={f.coverUrl} onChange={field("coverUrl")} placeholder="/blog/photo.jpg" aria-describedby="post-cover-hint" />
                <p id="post-cover-hint" className="text-xs text-ink-muted">{PHOTO_HELP}</p>
              </div>
              {f.coverUrl.trim() && /^(https:\/\/|\/)/.test(f.coverUrl.trim()) && (
                <img src={f.coverUrl.trim()} alt="" className="aspect-[16/9] w-full rounded bg-paper object-cover" />
              )}
              <div className="space-y-1.5">
                <Label htmlFor="post-cover-alt">Photo description (alt text)</Label>
                <Input
                  id="post-cover-alt"
                  className={FIELD}
                  value={f.coverAlt}
                  onChange={field("coverAlt")}
                  required={f.coverUrl.trim() !== ""}
                  aria-invalid={altMissing}
                  aria-describedby="post-cover-alt-hint"
                />
                <p id="post-cover-alt-hint" className={altMissing ? "text-xs font-medium text-red-800" : "text-xs text-ink-muted"}>
                  {altMissing ? ALT_MESSAGE : "Say what the photo shows, for example: floating cages on the Volta River at Akuse."}
                </p>
              </div>
            </fieldset>

            <fieldset className="space-y-3 rounded border border-line bg-white p-4">
              <legend className="px-1 text-sm font-semibold text-volta">Search engines (optional)</legend>
              <div className="space-y-1.5">
                <Label htmlFor="post-seo-title">Search title</Label>
                <Input id="post-seo-title" className={FIELD} value={f.seoTitle} onChange={field("seoTitle")} aria-describedby="post-seo-title-count" />
                <Count id="post-seo-title-count" value={f.seoTitle} max={65} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="post-seo-desc">Search description</Label>
                <Textarea id="post-seo-desc" rows={3} className="rounded bg-white" value={f.seoDescription} onChange={field("seoDescription")} aria-describedby="post-seo-desc-count" />
                <Count id="post-seo-desc-count" value={f.seoDescription} max={160} />
              </div>
              <p className="text-xs text-ink-muted">Left empty, Google gets the title and summary. A possible search result:</p>
              <SearchPreview f={f} />
            </fieldset>
          </div>
        </form>
      )}
    </div>
  );
}

// ---------- tab ----------

export default function BlogTab() {
  const token = useStaff((s) => s.token);
  const staff = useStaff((s) => s.staff);
  const canEdit = staff?.role === "OWNER" || staff?.role === "MANAGER";
  const canDelete = staff?.role === "OWNER";

  const [posts, setPosts] = useState<PostDTO[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");

  // Editor: open is true while the panel shows. editing is the saved post, or null for a new one.
  const [open, setOpen] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [editing, setEditing] = useState<PostDTO | null>(null);
  const [ed, setEd] = useState<EditorState>({ form: emptyForm(), saved: emptyForm() });
  const [session, setSession] = useState(0);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmClose, setConfirmClose] = useState(false);

  const [deleting, setDeleting] = useState<PostDTO | null>(null);
  const [removing, setRemoving] = useState(false);
  const listHeadingRef = useRef<HTMLHeadingElement>(null);

  const dirty = open && !readOnly && JSON.stringify(ed.form) !== JSON.stringify(ed.saved);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const d = await api<{ posts: PostDTO[] }>("/api/admin/posts", { token });
      setPosts(d.posts);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load posts.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  // Warn before leaving the page with unsaved edits
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const counts = useMemo(() => {
    const c = { ALL: 0, DRAFT: 0, SCHEDULED: 0, PUBLISHED: 0 };
    for (const p of posts ?? []) { c.ALL++; c[liveState(p)]++; }
    return c;
  }, [posts]);

  const shown = useMemo(() => (posts ?? []).filter((p) => filter === "ALL" || liveState(p) === filter), [posts, filter]);

  const setEdState = useCallback((fn: (s: EditorState) => EditorState) => setEd(fn), []);

  function openEditor(p: PostDTO | null, preview: boolean) {
    const form = p ? toForm(p) : emptyForm();
    setEditing(p);
    setEd({ form, saved: form });
    setReadOnly(preview);
    setFormError("");
    setSession((n) => n + 1);
    setOpen(true);
  }

  function closeNow() {
    setOpen(false);
    setConfirmClose(false);
    setEditing(null);
    setFormError("");
    requestAnimationFrame(() => listHeadingRef.current?.focus());
  }

  function requestClose() {
    if (dirty) setConfirmClose(true);
    else closeNow();
  }

  async function save() {
    const problem = checkForm(ed.form);
    setFormError(problem);
    if (problem) return;
    setSaving(true);
    try {
      const body = toBody(ed.form, editing);
      const res = editing
        ? await api<{ post: PostDTO }>("/api/admin/posts", { method: "PATCH", token, body: { id: editing.id, ...body } })
        : await api<{ post: PostDTO }>("/api/admin/posts", { method: "POST", token, body });
      const p = res.post;
      const form = toForm(p);
      setEditing(p);
      // Keep the body exactly as typed so the open editor and the saved copy match.
      setEd({ form: { ...form, body: ed.form.body }, saved: { ...form, body: ed.form.body } });
      const s = liveState(p);
      toast({
        title: "Saved",
        description:
          s === "PUBLISHED" ? `${p.title} is live at /blog/${p.slug}.`
          : s === "SCHEDULED" ? `${p.title} is scheduled for ${dateTimeText(p.publishAt)}.`
          : `${p.title} is saved as a draft.`,
      });
      void load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setRemoving(true);
    try {
      await api(`/api/admin/posts?id=${encodeURIComponent(deleting.id)}`, { method: "DELETE", token });
      toast({ title: "Deleted", description: `${deleting.title} is removed from the blog.` });
      setDeleting(null);
      void load();
    } catch (e) {
      toast({ title: "Could not delete", description: e instanceof Error ? e.message : "Try again.", variant: "destructive" });
    } finally {
      setRemoving(false);
    }
  }

  const closeDialog = (
    <Dialog open={confirmClose} onOpenChange={(v) => { if (!v) setConfirmClose(false); }}>
      <DialogContent className="rounded sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-left text-volta">Leave without saving?</DialogTitle>
          <DialogDescription className="text-ink">Your changes to this post since the last save will be lost.</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" className="min-h-11 rounded" onClick={() => setConfirmClose(false)}>Keep editing</Button>
          <Button variant="destructive" className="min-h-11 rounded" onClick={closeNow}>Discard changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (open) {
    return (
      <div>
        <EditorPanel
          key={session}
          editing={editing}
          state={ed}
          setState={setEdState}
          readOnly={readOnly}
          saving={saving}
          formError={formError}
          onSave={() => void save()}
          onClose={requestClose}
          editorSession={session}
        />
        {closeDialog}
      </div>
    );
  }

  const heading = (
    <div className="mb-6">
      <h2 ref={listHeadingRef} tabIndex={-1} className="text-2xl text-volta outline-none">Blog</h2>
      <p className="mx-auto mt-1 max-w-xl text-center text-sm text-ink-muted">
        Articles for farmers, partners and Google: guides, fingerling care, cage farming, training stories and company news.
      </p>
    </div>
  );

  if (loading && !posts) {
    return (
      <div>
        {heading}
        <div role="status" className="space-y-px border border-line bg-line">
          {[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse bg-paper" aria-hidden="true" />)}
          <span className="sr-only">Loading posts</span>
        </div>
      </div>
    );
  }

  if (error && !posts) {
    return (
      <div>
        {heading}
        <div role="alert" className="rounded border border-red-200 bg-red-50 px-4 py-4">
          <p className="text-sm font-semibold text-red-800">Could not load posts.</p>
          <p className="mt-1 text-sm text-red-800">{error}</p>
          <Button variant="outline" className="mt-3 min-h-11 rounded" onClick={() => void load()}>Retry</Button>
        </div>
      </div>
    );
  }

  const FILTERS: { value: Filter; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "DRAFT", label: "Drafts" },
    { value: "SCHEDULED", label: "Scheduled" },
    { value: "PUBLISHED", label: "Published" },
  ];

  return (
    <div>
      {heading}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink">
          {canEdit
            ? canDelete ? "You can write, publish and delete posts." : "You can write and publish posts. Only the owner can delete."
            : "You can read and preview every post. A manager or the owner writes and publishes."}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" className="min-h-11 rounded" onClick={() => void load()} disabled={loading}>{loading ? "Refreshing" : "Refresh"}</Button>
          {canEdit && <Button className={PRIMARY} onClick={() => openEditor(null, false)}>New post</Button>}
        </div>
      </div>
      {error && <p role="alert" className="mb-3 text-sm text-red-800">Refresh failed: {error}</p>}

      <div className="mb-4 flex flex-wrap gap-1" role="group" aria-label="Show posts by status">
        {FILTERS.map((x) => (
          <button
            key={x.value}
            type="button"
            aria-pressed={filter === x.value}
            onClick={() => setFilter(x.value)}
            className={`min-h-11 rounded border px-4 text-sm font-semibold ${filter === x.value ? "border-volta bg-volta text-white" : "border-line bg-white text-volta hover:bg-paper"}`}
          >
            {x.label} <span className="tnum font-normal">({counts[x.value]})</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="border border-line bg-white py-10 text-center text-sm text-ink">
          {counts.ALL === 0
            ? `No posts yet.${canEdit ? " Choose New post to write the first one." : ""}`
            : "No posts with this status."}
        </p>
      ) : (
        <>
          <div aria-hidden="true" className={`hidden gap-x-4 border border-b-0 border-line bg-paper px-5 py-2 text-xs font-medium text-ink-muted md:grid ${COLS}`}>
            <span>Post</span><span>Status</span><span>Category</span><span>Last updated</span><span className="w-32" />
          </div>
          <ul className="divide-y divide-line border border-line bg-white">
            {shown.map((p) => (
              <li key={p.id} className={`grid gap-x-4 gap-y-1.5 px-4 py-4 sm:px-5 md:items-center ${COLS}`}>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-volta">{p.title}</span>
                  <span className="block truncate font-mono text-xs text-ink-muted">/blog/{p.slug}</span>
                </span>
                <span className={`text-sm font-semibold ${statusClass(p)}`}>{statusLabel(p)}</span>
                <span className="text-sm text-ink">{p.category}</span>
                <span className="tnum text-sm text-ink-muted"><span className="md:sr-only">Updated </span>{dateTimeText(p.updatedAt)}</span>
                <span className="flex flex-wrap gap-2 md:justify-end">
                  {canEdit ? (
                    <Button variant="outline" className="min-h-11 rounded border-line" onClick={() => openEditor(p, false)}>Edit<span className="sr-only"> {p.title}</span></Button>
                  ) : (
                    <Button variant="outline" className="min-h-11 rounded border-line" onClick={() => openEditor(p, true)}>Preview<span className="sr-only"> {p.title}</span></Button>
                  )}
                  {canDelete && (
                    <Button variant="ghost" className="min-h-11 rounded text-red-800 hover:bg-red-50 hover:text-red-900" onClick={() => setDeleting(p)}>
                      Delete<span className="sr-only"> {p.title}</span>
                    </Button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <Dialog open={!!deleting} onOpenChange={(v) => { if (!v && !removing) setDeleting(null); }}>
        <DialogContent className="rounded sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-left text-volta">{deleting ? `Delete "${deleting.title}"?` : "Delete"}</DialogTitle>
            <DialogDescription className="text-ink">
              It is removed from the blog and cannot be brought back. Links to it will stop working.
              To take it off the blog for now, edit it and set the status to Draft instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="min-h-11 rounded" onClick={() => setDeleting(null)} disabled={removing}>Keep it</Button>
            <Button variant="destructive" className="min-h-11 rounded" onClick={() => void confirmDelete()} disabled={removing}>{removing ? "Deleting" : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
