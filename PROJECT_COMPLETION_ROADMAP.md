# Aria Basketball Club — Elite Digital Platform Roadmap

This document is the implementation and acceptance checklist for the 19-section product brief. Status is based on source-code inspection and the production D1 schema/content snapshot, not merely on a visible label or an untested form.

Legend: Existing = implemented in the current codebase. Partial = a foundation exists but required capabilities remain. Not implemented = no implementation was found. Content needed = code exists but club-approved content has not been entered.

## Current audit

| # | Section | Status | Remaining acceptance work |
|---|---|---|---|
| 1 | Visual design and motion | Partial — responsive layout, accessible keyboard focus, skip-to-content navigation and reduced-motion support implemented | Finish image optimization, typography and visual QA at phone/tablet/desktop/large-screen breakpoints. |
| 2 | Home page | Partial | Complete all hero/feature blocks, make each block data-driven, and hide empty blocks gracefully until approved content exists. |
| 3 | Player system | Core features implemented; content and QA remain | Public player directory supports bilingual search, category and position filters, and comparison of up to three players. Profiles show recorded season aggregates and up to ten recent game-by-game box-score entries from published matches, including opponent, date, score and player statistics where recorded. Remaining: richer analytics and full device/accessibility QA. Missing data is not represented as zero. |
| 4 | Match center | Partial — season archive and match reports enhanced | Public match search, season/competition/status filters, archive groups split by competition and calendar season, quarter-by-quarter score display, per-match player box scores and expandable full match reports from the bilingual report fields. Admin can record quarter scores and select registered players for box scores. Standings remain manually entered and published by admins; automatic calculation is not enabled because competition rules and complete opponent results are not consistently recorded. Remaining: future fixture workflow and standings validation against each competition's official rules. |
| 5 | Club history | Partial | Add structured founding/mission/vision/values/leadership fields and accessible year-by-year interactive timeline. Real historical facts must be supplied by the club. |
| 6 | Honors and trophies | Partial | Add award type/rank/date/competition/media fields and dedicated trophy detail pages; content requires club confirmation. |
| 7 | News and announcements | Partial — bilingual categories, featured state, public labels and featured-first display implemented in PR #56 | Remaining: related-article recommendations, deeper editorial workflow and full device QA. |
| 8 | Photo/video gallery | Partial — multiple image uploads, embedded/hosted video playback, accessible full-screen viewer and bilingual named albums implemented in PR #57 | Remaining: optional album cover/ordering controls, responsive/lazy-media and device QA. |
| 9 | Coaches and management | Structured bilingual profiles implemented; approved content and QA remain | Admin supports separate bilingual structured profiles for coaches, referees and club staff, including role, department, service years, responsibilities, experience, education, certificates and achievements; public profiles display available verified fields. Real biographies, roles and photos must be supplied and approved by the club. Remaining: management taxonomy review and responsive/accessibility QA. |
| 10 | Academy | Partial — core workflow implemented | Public bilingual programme cards and application form; private programme CRUD and application review/status workflow. Remaining: club-approved programmes, schedule details, coach assignments, and mobile/desktop end-to-end QA. |
| 11 | Membership and fans | Partial | Existing player membership is not a fan account/newsletter system. Fan signup and double opt-in email remain blocked until a verified sender domain and email provider are configured; no Cloudflare DNS zone/custom domain is currently attached to this account. Do not collect newsletter subscriptions without working confirmation and unsubscribe delivery. |
| 12 | Sponsors and partners | Partial — sponsor profile cards and safe HTTPS website links supported | Add approved sponsor details, logo/media, partnership opportunity content and complete sponsor enquiry workflow. |
| 13 | Contact | Partial — contact form, bilingual FAQ and sponsor enquiry entry point implemented | Verify approved address/map/social links and complete spam/security regression. |
| 14 | Dari and English | Partial — bilingual public navigation, FAQ and core modules implemented | Complete page-by-page dynamic-field, persistence, RTL/LTR, validation/error and language metadata QA on real devices. |
| 15 | Admin console | Partial — mandatory TOTP 2FA deployed in PR #61 | Password + authenticator-code login, encrypted TOTP seeds, one-time hashed recovery codes, rate-limited challenges and replay protection are implemented. Production D1 schema is applied. Production owner and editor accounts are active and both have completed TOTP enrollment; owner/editor login with authenticator and email OTP was verified, and owner login notification email was received. Remaining: role-matrix review and full production-data backup/restore drill. |
| 16 | Global search | Partial — bilingual public search implemented | Searches players, published club content (including staff, match reports, honours, news, gallery and sponsor records) and tournament announcements. Announcement results route to the Match Center; searchable content includes extra bilingual details. Dedicated filters and deeper season indexing remain. |
| 17 | Analytics and dashboard | Partial — anonymous daily page-view totals and popular sections for the last 30 days implemented | Counts are aggregated by section and day without IP addresses, cookies, account IDs or visitor profiles; 400-day retention cleanup runs on page-view writes. Device summaries and deeper club aggregates remain. |
| 18 | Security and quality | Partial — same-origin mutation checks, secure session cookies, upload MIME/signature checks, rate limits, baseline response security headers and mandatory TOTP 2FA implemented | RFC 6238 TOTP vector, AES-GCM/HKDF seed-encryption round-trip, Worker syntax, API route coverage and D1 migration tests pass. Static review confirms secure/HttpOnly/SameSite=Strict session cookies, Origin checks on identified state-changing routes, rate-limited authentication challenges, hashed recovery codes, encrypted TOTP seeds and upload-host/MIME checks. Review items still open: add/validate a Content-Security-Policy, review the global wildcard Access-Control-Allow-Origin response header and document the threat model. The production D1 SQL export job completed successfully on 2026-12-31; however, the exported SQL was not downloaded/imported into an isolated database in this session, so full production-data restore remains unverified. The admin-panel JSON backup intentionally omits authentication tables and must not be treated as a complete disaster-recovery backup. Owner/editor TOTP enrollment and login verification are complete. Remaining: CSP/CORS hardening review, full production-data restore drill, accessibility/performance and real-device regression. |
| 19 | Signature Aria experiences | Partial — Player Experience, Match Center and season archive foundations implemented | Remaining: Legends, Hall of Fame, Digital Museum, Fan Zone and Talent Development, subject to approved content. |

## Latest implementation checkpoint (2026-12-31)

- Owner and editor have both completed TOTP enrollment and verified sign-in; email OTP sign-in and owner email notification were also tested successfully.
- Production D1 SQL export completed successfully on 2026-12-31. A full restore drill is still pending because the SQL export has not yet been transferred into an isolated D1 database and verified.
- Static security review on 2026-12-31 confirmed the main authentication and mutation safeguards. Follow-up hardening items: evaluate a Content-Security-Policy and narrow/document the global wildcard CORS header.

- PR #48: structured bilingual management/staff profiles merged.
- PR #49: clearly separated academy registration and player membership labels merged; underlying forms remain separate.
- PR #56: news editor supports bilingual category labels and a featured toggle; public news displays the active-language category and prioritizes featured items.
- PR #57: gallery editor supports bilingual album names; public gallery groups images and videos into named albums while preserving legacy media links.
- PR #59: public news cards have stable direct anchors and bilingual share actions, using the device share sheet with clipboard/manual fallback; validation and Cloudflare deployment succeeded.
- PR #61: mandatory administrator TOTP 2FA merged and deployed (Worker version `a8676b34-9d6a-4241-b925-ef86f6e6224f`); production D1 migration `0010_admin_two_factor.sql` applied. Owner/editor accounts are active but still need to enroll an authenticator and save their recovery codes.
- PR #63: hardened administrator 2FA with atomic five-attempt challenge reservations, mandatory short-lived enrollment challenges, and conditional TOTP enrollment updates to prevent concurrent/replayed confirmation. CI validation and Cloudflare deployment succeeded; active owner/editor accounts still need to enroll.
- Backup drill: isolated empty preview schema was rebuilt in a separate test D1, then insert/read/delete smoke tests passed. This verifies schema compatibility, not a full production-data restore.
- Added a bilingual visitor FAQ covering application review, academy vs player membership, player statistics and sponsorship enquiries.
- Added a sponsorship/partnership contact entry point. It uses the existing contact form; no separate sponsor account or new database table was introduced.
- Public global search indexes players, published club content and tournament announcements; results link to the matching public sections. Dedicated filters and deeper season indexing remain.

## Production content snapshot (2026-12-30)

- Player profiles: 1.
- Approved membership requests awaiting administrator conversion: 1.
- No club-content records were found in the audited content types at the time of review.
- No tournament announcements or contact messages were found in the production snapshot.
- Active administrator roles were present in production; both are now required to enroll TOTP before accessing admin functions.
- No Cloudflare DNS zone/custom domain is attached to this account, so a verified sender domain for double-opt-in newsletter email is not configured.

No invented player biographies, match results, coaches, referees, awards, sponsors or club history may be added to production.

## Delivery sequence

### Track A — foundation and data integrity
1. Keep schema.sql aligned with live D1 tables and ordered migrations.
2. Add automated checks for schema drift and required API routes.
3. Establish a repeatable staging/test database and smoke tests.
4. Verify role permissions and upload ownership before expanding admin UI.

### Track B — core sports data
1. Structured player statistics by season and match.
2. Match center with quarter scores, roster, box score and reports.
3. Competition/season archive and validated standings.
4. Player search, filters, comparison and former-player archive.

### Track C — club identity and publishing
1. Structured history timeline and honors/trophy records.
2. News categories, featured/related news and public search.
3. Staff profiles and media albums/video playback.
4. Sponsor pages and inquiry workflow.

### Track D — academy and community
1. Academy programs, age groups and private applications.
2. Separate fan signup/newsletter consent and notification preferences.
3. Fan Zone and Talent Development content.

### Track E — premium experiences and quality
1. Legends, Hall of Fame and Digital Museum.
2. Responsive performance, accessibility and reduced-motion polish.
3. 2FA, backup restore drill, security regression and cross-browser/device tests.
4. Final content approval and launch acceptance.

## Launch gates

A section is not complete until:
- public UI works in both Dari and English;
- authorized admins can create, edit, publish, archive and delete/restore where applicable;
- data persists in D1 and uploaded media persists in object storage;
- mobile and desktop flows are tested;
- empty, validation, error and permission states are tested;
- no fabricated club facts are used.

A feature that depends on club information remains Content needed, not falsely marked complete.
