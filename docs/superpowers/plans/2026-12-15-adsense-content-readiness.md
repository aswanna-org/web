# AdSense Content Readiness Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Keep all public pages available while excluding temporary placeholder pages from search indexing and limiting AdSense requests to English pages with loaded content.

**Architecture:** Reuse the existing `SEO` component's `noindex` prop on the six placeholder list/detail pages. Keep the existing `GoogleAd` component and ad units; gate News and Agricultural Notices sidebar ads on a completed, non-empty data load.

**Tech Stack:** React, TypeScript, React Router, Vite, existing `SEO` and `GoogleAd` components.

**Spec:** `docs/superpowers/specs/2026-12-15-adsense-content-design.md`

## Global Constraints

- Keep all routes and page content available to users; do not delete or redirect pages.
- Set `noindex` on the six placeholder list/detail pages for research papers, extension materials, and agricultural educational institutes.
- Do not add AdSense units to placeholder pages.
- Preserve existing `GoogleAd` placements on eligible content pages; its shared component already prevents ad requests on Sinhala routes.
- Ensure existing listing-page ad placements are shown only when actual content is loaded, not during loading, empty-result, or error states.
- Cancel stale News requests so only the current query can update the result list and loading gate.
- Revisit `noindex` after those pages contain substantial, accurate, original content.
- No invented agricultural facts or new editorial copy without verified source material.
- No changes to bilingual routing, page URLs, or unrelated AdSense settings.

## Review Focus

- **English and Sinhala placeholder routes:** both language variants must receive `noindex, nofollow`; no ad units are added there.
- **Navigation from a noindex route to an indexable route:** the shared SEO component must restore the normal robots directive on the next page.
- **News and notices while loading or with zero results:** sidebar ads must not render until data has loaded and at least one entry exists.
- **News and notices with entries:** retain their current ad placements on English routes; Sinhala must continue to render no ads through `GoogleAd`.
- **Overlapping News searches:** a stale request must not clear the loading state or replace results for the latest search.
- **Direct detail-route visits:** the placeholder detail pages must remain reachable and receive noindex.

---

### Task 1: Keep Placeholder Pages Available but Out of Search Indexes

**Files:**
- Modify: `src/pages/public/ResearchPapers.tsx`
- Modify: `src/pages/public/ResearchPaperDetail.tsx`
- Modify: `src/pages/public/AgriExtensionMaterials.tsx`
- Modify: `src/pages/public/AgriExtensionMaterialDetail.tsx`
- Modify: `src/pages/public/AgriculturalEducationalInstitutes.tsx`
- Modify: `src/pages/public/AgriculturalEducationalInstituteDetail.tsx`
- Modify: `src/pages/public/News.tsx`
- Modify: `src/pages/public/AgriNotices.tsx`
- Test: existing project build, lint, and route-level browser verification (no test runner is configured)

**Interfaces:**
- Consumes: `SEO({ noindex?: boolean })` from `src/components/common/SEO.tsx`; `GoogleAd` English-only behavior from `src/components/common/GoogleAd.tsx`.
- Produces: the six placeholder page components emit `noindex, nofollow`; News and Agricultural Notices sidebar ads render only after their data load completes with at least one result.

- [x] **Step 1: Mark all six placeholder list/detail pages `noindex`**

  Set `noindex={true}` on each existing page-level `<SEO>` element. Do not remove page content, change canonical URLs, or alter route definitions.

- [x] **Step 2: Gate the News sidebar ad**

  In `src/pages/public/News.tsx`, use an `AbortController` and cancellation guard so only the current request can update results or `isLoading`. Render the existing sidebar `<GoogleAd>` only when `!isLoading && newsList.length > 0`. Leave the in-feed placement unchanged; it already sits inside the non-empty results branch.

- [x] **Step 3: Gate the Agricultural Notices sidebar ad**

  In `src/pages/public/AgriNotices.tsx`, render the existing sidebar `<GoogleAd>` only when `!isLoading && notices.length > 0`. Leave the in-feed placement unchanged; it already sits inside the non-empty results branch.

- [x] **Step 4: Run project validation**

  Run `npm run build` and targeted ESLint on all eight modified TSX files from `aswanna-web`.
  Expected: the build passes. Targeted ESLint reports no new issues in the changed files; the full-project lint baseline already fails with unrelated existing issues.

- [x] **Step 5: Verify route and ad behavior**

  Visit each of the six routes under `/en/` and `/si/`; confirm pages remain reachable and the document has `meta[name="robots"]` content `noindex, nofollow`. Navigate from one of those routes to an indexable page and confirm the normal robots directive returns.

  On News and Agricultural Notices, confirm sidebar ads are absent while loading and when results are empty, and present only after results load on English routes. Confirm the shared `GoogleAd` continues to return no ad on Sinhala routes.

  Start overlapping News searches, complete the stale response first, and confirm the latest search remains in its loading state without a sidebar ad until its own response completes.

  Verified all six placeholder routes under both languages (12 routes), robots reset after navigating to `/en/about`, and sidebar ad behavior for loading/empty and populated English/Sinhala cases.

## Self-Review

- Spec coverage: all retained routes, placeholder noindex, no new placeholder ads, existing English-only ad behavior, and empty/loading listing states are covered by Task 1.
- Step scan: each implementation step changes one behavior; validation and route checks are separate and measurable.
- Type consistency: the plan uses existing `noindex`, `isLoading`, `newsList`, `notices`, and `GoogleAd` APIs.
- Review Focus: each listed route or state is explicitly checked in Step 5.
- Proportion: one task matches the small, coupled scope; no dependencies, new test framework, or unrelated SEO/content changes are planned.
- Validation adjustment: the pre-change full lint run found 380 errors and 30 warnings across the project; the user approved proceeding without unrelated fixes, so validation uses ESLint on the changed files.
