# Xiaohongshu to Feishu Markdown Design

## Goal

Add a private workflow for collecting Xiaohongshu posts by URL, extracting both visible post text and image text, summarizing the material, and updating a fixed Feishu document as a Markdown-style knowledge note.

The feature is for single-user local use. It can rely on local browser login state and private environment variables instead of multi-user authentication.

## Confirmed Decisions

- Input method: paste a Xiaohongshu post URL into the website.
- Xiaohongshu access: use Playwright with a persistent local browser profile so the user can log in once and reuse the session.
- Image text extraction: use a configurable vision provider, with Volcengine/Doubao as the first implementation target.
- Feishu target: configure one fixed Feishu document token in `.env.local`.
- Feishu document layout: keep a continually updated top section for synthesized insights and actions, and append one traceable section per processed post.
- Local persistence: store structured post records locally so repeated links can be detected and previous source material can be used when refreshing the Feishu summary.

## User Experience

Add a new page named "Xiaohongshu Knowledge" or a Chinese equivalent in the side navigation.

The page contains:

- A URL input for a Xiaohongshu post link.
- A primary action to fetch, analyze, and update Feishu.
- Status states for fetching, image analysis, summarization, Feishu update, and completion.
- A recent-post list showing processed links, title, source status, OCR status, and Feishu update time.
- Error messages that distinguish login/session failures, extraction failures, vision provider failures, and Feishu API failures.

The first version does not need batch import. One URL at a time is enough.

## Architecture

### Frontend

Create a client component for the new page. It posts a URL to an API route and renders the processing result returned by the backend.

The frontend should not store secrets. It should only send the target Xiaohongshu URL and display backend status.

### API Routes

Add API routes under `app/api/xhs-feishu`.

Expected routes:

- `POST /api/xhs-feishu/process`: validate the URL, run the pipeline, persist the result, update Feishu, and return the processed post summary.
- `GET /api/xhs-feishu/posts`: read local structured records for display.

The `POST` route should run on the Node.js runtime because it needs filesystem access and Playwright.

### Pipeline Modules

Create focused modules under `lib/xhs-feishu`:

- `xhs-browser.ts`: owns Playwright launch and persistent profile setup.
- `xhs-extractor.ts`: opens a Xiaohongshu link and extracts title, author, body text, publish metadata, image URLs or screenshots, and canonical URL.
- `vision.ts`: provider interface for image understanding; first provider is Volcengine/Doubao.
- `summarizer.ts`: creates per-post Markdown sections and recalculates the global insight/action section from stored posts.
- `feishu.ts`: obtains Feishu tenant access token and updates the configured document.
- `store.ts`: reads and writes local processed-post records.

Each module should expose a narrow interface so scraping, OCR, summarization, and Feishu updates can be tested or replaced independently.

## Data Model

Store processed posts in `storage/xhs-feishu-posts.json`.

Each record should include:

- `id`: stable hash or normalized URL-derived id.
- `sourceUrl`: original user input URL.
- `canonicalUrl`: resolved post URL when available.
- `title`: extracted title.
- `author`: extracted author if available.
- `publishedAt`: extracted date if available.
- `capturedAt`: processing time.
- `bodyText`: visible post text.
- `images`: array of image records with URL, local snapshot path if available, and vision text.
- `summary`: generated post summary.
- `keyPoints`: extracted core points.
- `actions`: suggested actions.
- `markdownSection`: generated section content for Feishu.
- `feishuUpdatedAt`: last successful Feishu update time.
- `status`: `processed`, `partial`, or `failed`.
- `errors`: recoverable error details.

Images may be stored as remote URLs only in the first version. Local snapshots are useful if direct image URLs expire and should be added if the scraper can obtain reliable image bytes.

## Feishu Document Format

The Feishu document should keep this structure:

```md
# Xiaohongshu Knowledge Digest

## Synthesized Insights

...regenerated from all processed posts...

## Action List

- ...

## Post Records

### <post title>

- Source: <url>
- Author: <author>
- Captured At: <capturedAt>

#### Summary

...

#### Key Points

- ...

#### Actions

- ...

#### Original Text

...

#### Image Text And Visual Notes

##### Image 1

...
```

The implementation should treat Feishu as the destination copy. Local JSON remains the source of truth for regeneration.

## Feishu Update Strategy

Use Feishu official APIs with credentials from `.env.local`:

- `FEISHU_APP_ID`
- `FEISHU_APP_SECRET`
- `FEISHU_DOC_TOKEN`

The safest first implementation is to regenerate the desired document Markdown from local records and update the configured Feishu document to match it. If Feishu block-level replacement proves awkward, implement a conservative two-step strategy:

1. Maintain an identifiable managed section in the document.
2. Replace or rebuild only that managed section while leaving any user-written content outside it untouched.

The code should make the managed boundary explicit in generated content.

## Vision Provider

Use a provider abstraction:

```ts
type VisionProvider = {
  describeImage(input: { imageUrl?: string; imageBase64?: string; prompt: string }): Promise<string>;
};
```

First provider: Volcengine/Doubao, configured by:

- `VOLCENGINE_API_KEY`
- `VOLCENGINE_MODEL`
- optional `VOLCENGINE_BASE_URL`

The prompt should ask the model to extract:

- All visible text.
- Product names, places, prices, times, and concrete details.
- Any relationship between image text and the post body.
- A concise description of non-text visual context that matters for the note.

## Error Handling

Handle common failures explicitly:

- Not logged in to Xiaohongshu: return a login/session error and tell the user to open the Playwright profile and log in.
- Post not accessible: return a fetch/access error.
- Image extraction failed: continue with body text and mark the post as partial.
- Vision provider failed: continue without image text and mark image OCR as failed.
- Feishu update failed: keep the local processed record and allow retry.

The pipeline should prefer partial progress over losing work.

## Security And Privacy

All credentials stay in `.env.local`.

Do not send Xiaohongshu cookies to the frontend. Playwright session data stays under the configured local user data directory.

Because image content is sent to the vision provider, the UI should make it clear that image analysis uses an external model service.

## Testing

Add unit tests where practical for:

- URL validation and stable id generation.
- Local store read/write normalization.
- Markdown rendering from processed posts.
- Feishu payload generation boundaries.

For Playwright scraping, add a manual verification checklist instead of brittle automated tests:

- Logged-out profile reports login/session error.
- Logged-in profile extracts a known post title/body/images.
- A post with multiple images produces multiple image records.
- Reprocessing the same link does not duplicate the Feishu section.

## Implementation Notes

This repository is currently not a git repository, so the design document cannot be committed from this workspace.

Existing project patterns to reuse:

- Next.js App Router pages and API routes.
- Node.js API runtime for filesystem-backed features.
- `storage/*.json` local persistence style from `lib/chat-history.ts`.
- Existing environment variable pattern in `.env.local`.

## Out Of Scope

- Multi-user accounts.
- Batch import.
- Comment scraping.
- Full Xiaohongshu API integration.
- Creating new Feishu documents automatically.
- Guaranteeing scraper stability against Xiaohongshu page changes or platform risk controls.
