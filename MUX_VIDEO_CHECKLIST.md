# Add Mux Video Support to Sanity Studio

Goal: let the client upload a video in Studio (via Mux) and have it playable on the
front end (staggs hill website repo, separate project) with a real player —
adaptive streaming, thumbnail, scrubbing, etc.

## 0. Prerequisites (gather before starting)
- [ ] Mux account access confirmed (client already has one — get the **Access Token ID**
      and **Access Token Secret** from Mux dashboard → Settings → Access Tokens).
      These are secrets — do not commit them to the repo.
- [ ] Confirm which content should get a video field first (pick one to start,
      others can follow the same pattern):
      - A field on the existing `event` document (`schemaTypes/eventType.ts`) —
        e.g. event recap videos, similar to how `flyer` (image) already works there.
      - A new standalone `video` document type (for a video gallery / swing tips page).
      - Something else the client asked for.

## 1. Install the plugin
- [ ] `npm install sanity-plugin-mux-input`
- [ ] Add `muxInput()` to the `plugins` array in `sanity.config.ts` (alongside
      `structureTool` and `visionTool`).

## 2. Connect Mux credentials
- [ ] In the deployed Studio (or locally via `npm run dev`), open the Mux plugin's
      setup screen inside Studio and paste in the Access Token ID/Secret —
      the plugin stores this as a secret document in the dataset itself
      (not in `.env` — that's how this plugin works by design).
- [ ] Verify the connection shows "connected" in the plugin settings pane.

## 3. Add the schema field
- [ ] Add a `mux.video` type field wherever decided in step 0, following the
      existing pattern in `eventType.ts` (see how `flyer` is defined as an
      `image` field with a `flyerQuestion` boolean toggle — same
      show/hide pattern can apply to a video field).
- [ ] If going the standalone route, create `schemaTypes/videoType.ts` modeled
      after `eventType.ts` (title, description, the `mux.video` field, maybe a
      category), then register it in `schemaTypes/index.ts` the same way
      `eventType` is registered.
- [ ] If it's a new standalone document type, decide whether it needs its own
      entry in `deskStructure.js` (see how `event` gets its own list item with
      icon + child list — same pattern) or if the default
      `S.documentTypeListItems()` fallback is fine.

## 4. Test uploading in Studio
- [ ] Run `npm run dev`, open Studio, upload a test video through the new field.
- [ ] Confirm it shows a processing/thumbnail state, then plays back inside
      Studio's own preview once Mux finishes transcoding.
- [ ] Deploy the Studio (`npm run deploy`) so the client can use the real one.

## 5. Hand off to the front-end (separate repo: Stagg Hill website)
This part happens in the **website repo**, not this Studio repo — flag it back
so it gets picked up there:
- [ ] Query will need to pull the Mux `playbackId` off the video field (the
      plugin's GROQ shape is `asset->playbackId`).
- [ ] Front end loads Mux's `mux-player` web component via a `<script>` tag
      (no build step needed, matches the site's existing plain HTML/JS setup)
      and renders `<mux-player playback-id="...">`.

## 6. Sanity check before calling it done
- [ ] Confirm video is NOT publicly listed/downloadable in a way the client
      doesn't want (Mux playback can be set to "public" or "signed" — for a
      no-sensitive-content golf club site, public playback is simplest and fine).
- [ ] Confirm removing/replacing a video in Studio correctly updates the
      front end within a reasonable time (Sanity CDN cache).
