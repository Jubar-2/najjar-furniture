# Project Audit — Services CMS and Header Marquee

Audit date: 2026-11-28

## Completed features

- Public pages share the existing Header, Footer, palette, and typography.
- The Services CMS has Mongo-backed service records, authenticated control-panel APIs, Cloudinary image upload handling, rich content editing, preview, status management, ordering, and SEO fields.
- Public service listing/detail routes read published records, support nine-per-page pagination, related services, canonical/social metadata, FAQ schema, and quote links.
- Contact requests accept a selected published service.

## Incomplete features

- There is no site-wide announcement/marquee setting or editor. The existing Settings page is for account security and SEO verification, so announcements need a small dedicated setting model and UI within that page.
- Admin-authenticated end-to-end CRUD and Cloudinary upload have not been exercised in this environment; only API authorization and public route smoke checks were previously available.

## Bugs and inconsistencies found

- Service FAQs were rendered twice on detail pages: once according to the editable editorial order and again as a standalone accordion.
- The service PATCH handler did not explicitly connect to MongoDB before reading/updating the record.
- A stacked service section with a left-positioned image could render its image twice.
- The repository contains pre-existing unrelated lint failures; targeted checks are needed to distinguish them from this work.

## Backend, security, and performance review

- Control-panel routes use both middleware and explicit session checks. Service content is validated with Zod, and public service queries constrain records to `PUBLISHED`.
- Rich text is sanitized before rendering. Upload handling enforces a per-image limit and cleans up assets when writes fail.
- MongoDB has no relational migration framework here; schemas and indexes are defined through Mongoose. Existing service catalog migration uses insert-only writes.
- No global announcement settings module exists. The implementation will use a singleton Mongo settings document with authenticated control-panel read/update endpoints and a public read-only endpoint.
- The production build previously stalled during optimized compilation and was interrupted; no passing build result is claimed.

## Design and responsive review

- Public services use the warm cream, walnut, and brass palette and reuse the site Header/Footer. Cards use consistent image ratios and responsive grid breakpoints.
- Header is a client component with a responsive mobile menu. The announcement strip must preserve its existing logo/navigation layout and respect reduced-motion preferences.

## Recommended fixes

1. Remove duplicate FAQ rendering and correct editorial image placement.
2. Connect MongoDB explicitly in every service mutation/read handler.
3. Add database-managed announcement messages and controls under Settings.
4. Add a requestAnimationFrame marquee with resize recalculation, hover/reduced-motion pause, and accessible links.
5. Re-run type, targeted lint, diff, route, and available database checks; report build and authenticated test limitations accurately.

## Audit fixes and new work

- Removed the standalone duplicate FAQ accordion so the admin-controlled `sectionOrder` is the single source for FAQ placement.
- Fixed stacked/split editorial image placement, bounded invalid pagination parameters, explicitly connected MongoDB in service updates, and cleaned up newly uploaded images if an update target disappears.
- Replaced permissive rich-text cleanup with an allowlist sanitizer that strips event handlers and unsafe URL schemes.
- Added singleton announcement settings, admin editing for enablement/messages/order/link/speed/direction, a public read-only endpoint, and an accessible requestAnimationFrame marquee in the shared header.
- Kept the existing navigation and footer structure and reused the site's walnut, cream, and brass colors.
- Fixed the homepage hero hydration race by rendering CMS hero content as a Server Component, outside the client query hydration path. The existing admin update route revalidates the homepage.

## Verification results

- `npx tsc --noEmit`: passed.
- Targeted ESLint over changed Services, announcement, and Settings files: passed.
- `git diff --check`: passed.
- Full `npm run lint`: fails on 19 existing errors in unrelated portfolio, home data, page editor, social icon, and hook files; the targeted changed-file lint is clean.
- Local route smoke checks: public announcement API returned 200 with a disabled empty default; unauthenticated announcement admin API returned 401; published services API returned six records; a published service detail returned 200; an unknown service returned 404.
- Existing six service catalog records were inserted by the insert-only `npm run seed:services` migration earlier in this task; it completed successfully and does not overwrite matching slugs.
- Authenticated admin CRUD and Cloudinary upload could not be exercised without an admin session. Responsive behavior was reviewed in code but not browser-automated.
- Production build did not complete: the first attempt stalled during optimized compilation, and a retry reported another build process holding `.next/lock`. I left generated build state untouched rather than remove a lock that could belong to another running process.
