# AdSense content readiness design

## Intent

Improve AdSense review readiness without deleting any public pages or routes. Keep ads restricted to English pages and avoid requesting ads on placeholder or content-empty screens.

## Approaches

- **Add more ad units everywhere:** rejected because more ads do not address low-value content and can violate the no-content policy.
- **Temporarily noindex placeholder pages and keep them available:** selected because it preserves the pages and URLs while reducing thin "Coming Soon" pages in search results.
- **Keep placeholders indexed and write new content:** deferred because accurate agricultural/institutional content needs verified source material.

## Design

- Keep all routes and page content available to users; do not delete or redirect pages.
- Set `noindex` on the six placeholder list/detail pages for research papers, extension materials, and agricultural educational institutes. The shared `SEO` component already supports this.
- Do not add AdSense units to placeholder pages. Preserve the existing `GoogleAd` placements on eligible content pages; its shared component already prevents ad requests on Sinhala routes.
- Ensure existing listing-page ad placements are shown only when actual content is loaded, not during loading, empty-result, or error states.
- Ensure stale News requests cannot publish results or clear the loading gate for a newer request.
- Revisit `noindex` after those pages contain substantial, accurate, original content.

## Constraints and non-goals

- No claim or guarantee that code changes alone will secure AdSense approval; Google makes the final review decision.
- No invented agricultural facts or new editorial copy without verified source material.
- No changes to bilingual routing, page URLs, or unrelated AdSense settings.

## Verification

- Build and lint the web project.
- Confirm each placeholder route emits `noindex, nofollow` while remaining reachable.
- Confirm existing AdSense placements still render only on `/en/*` and are absent on Sinhala and content-empty screens.
