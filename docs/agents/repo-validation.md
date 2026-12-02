---
title: next-docs Validation Guide
docType: guide
scope: repo
status: active
authoritative: true
owner: next-docs
language: en
whenToUse:
  - when validating public content, navigation, presentation, metadata, search, publishing, or governance changes
  - when selecting proof for a next-docs pull request
whenToUpdate:
  - when package scripts, output contracts, browser coverage, or CI behavior change
checkPaths:
  - AGENTS.md
  - .docpact/config.yaml
  - package.json
  - .nvmrc
  - scripts/build.mjs
  - scripts/check-env.mjs
  - scripts/*.test.mjs
  - scripts/verify-out.mjs
  - scripts/check-links.mjs
  - scripts/check-links.test.mjs
  - scripts/check-screenshots.mjs
  - app/**
  - components/**
  - lib/**
  - content/docs/**
  - public/**
  - context7.json
  - .github/workflows/**
  - .githooks/**
lastReviewedAt: 2026-12-02
lastReviewedCommit: ea385eb33f2b35560f29a7b97008d49361a5b244
lastReviewedNote: "Docs #277: captured all 30 remaining role-gated, team, and methanol case-study TianGong LCA Platform UI flows across zh/en/de/fr (120 localized Retina 144 DPI SHA-256 content-addressed PNGs under fumadocs-localized-v1 with universal email and personal-contact PII redaction), updated 28 MDX files (including team-function invitation/Notification Center filter and data-review left tab bar prose alignment across all 4 locales), removed all 30 superseded legacy PNGs, updated manifests/screenshots/classification.json to 100% localized UI coverage (305 total assets: 292 ui-localized across 73 flows + 13 neutral, 0 legacy unlocalized UI PNGs remaining), and updated PNG_FIXTURE in scripts/check-screenshots.test.mjs. Existing routing, validation, build, and publication contracts remain unchanged."
related:
  - AGENTS.md
  - .docpact/config.yaml
  - docs/agents/repo-architecture.md
---

## Validation guide

## Canonical commands

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
DEPLOY_ENV=ci CANONICAL_ORIGIN=http://localhost:3000 NEXT_PUBLIC_SEARCH_MODE=static pnpm build
```

`pnpm build` includes fail-closed bounded Node 24 and exact package-tool/environment validation, the general Node contract/link/editorial/UI-label tests, `check:editorial`, `check:ui-labels`, static export, `verify:out`, and `check:links`. Screenshot-validator tests intentionally remain outside `pnpm test`, `pnpm build`, pull-request CI, and release CI. Use `pnpm test:env`, `pnpm test:toolchain`, `pnpm test:links`, `pnpm check:editorial`, or `pnpm check:ui-labels` for regular focused diagnosis; the docs-impact mapped/replay worker owns `pnpm test:screenshots` when visual evidence is present.

## Editorial and UI-label gates

- `pnpm check:editorial` (`scripts/check-editorial.mjs`, tested by `scripts/check-editorial.test.mjs`) enforces `docs/agents/editorial-style.md` and `docs/agents/terminology.json` across `content/docs/**/*.mdx`: banned filler phrases, internal identifiers outside the final locale appendix heading (`## 技术参考` / `## Technical reference` / `## Technische Referenz` / `## Référence technique`), forbidden terminology variants, empty image alt text (`![](`), and manual heading numbering. `scripts/editorial-baseline.json` temporarily allows pre-existing legacy violations while failing on new violations or stale entries for cleaned files.
- `pnpm check:ui-labels` (`scripts/check-ui-labels.mjs`, tested by `scripts/check-ui-labels.test.mjs`) verifies every `**Label**{/*ui:key*/}` UI control binding against `manifests/ui-labels/platform-labels.json` for the page's locale and rejects orphan markers. Refresh the snapshot from `platform` via `node scripts/sync-ui-labels.mjs --platform ../platform` (which reads `git show <ref>:src/locales/<loc>/*.ts` and records `sourceCommit`).

## Dependency consumer checks

`scripts/dependency-consumers.test.mjs` runs inside the existing general test and
build commands. It exercises the installed Algolia requester/reconciliation,
Fumadocs Node loader and macro compiler, Next SWC and CSS hosts, image codecs,
and selected security-sensitive parser/math/source-map consumers. Inputs are
finite and synthetic; the requester does not contact a live search index, and
image generation permits only bounded embedded WASM data URLs. Production
credentials and service endpoints are not required.

Each native child has an execution deadline and a separate bounded stdio-close
join. An unexpected failure retains its owned fixture path for inspection;
releasing observation handles or acknowledging `esbuild.stop()` does not prove
that every native descendant exited. Task-owned external resource observation
records actual cleanup when required. It is not an additional contributor setup
step or a replacement for the canonical build and hosted checks.

A passing consumer check does not replace corpus-level parser comparisons,
registry audit evidence, static-output/link validation, browser qualification or
the separate disposition of vendored code not represented by the lockfile.

## Proof by change type

- Public content: update all four locale variants; run lint and the complete build.
- Reader-first tool guides: `scripts/tool-guides.test.mjs` and `scripts/public-doc-inventory.test.mjs` cover the 19-page/four-language structure, complete JSON inputs, tool separation, published versions, duplicate URL rejection, and search inclusion. Execute published CLI OAuth/list/get/search and independent Skill installation in an isolated session; test positive/negative local CLI validation and native tidas validation/conversion/roundtrip. Record actual outputs and scope without credentials. Reader review must cover installation, client discovery, empty/error states, immediate exit checks, and the distinction between read-only, preflight, write, and readback. Preserve advanced material but remove unsupported command examples.
- CLI first-install onboarding: the first executable `auth login` example must pin verified 0.1.8, precede custom templates, and contain no required public env assignments. Every locale retains the exact CLI loopback callback, explicit headless destination/key/mode, private sessions, and revocation limits. `scripts/oauth-doc-contract.test.mjs` rejects missing/unpinned login examples; release evidence must separately prove the real published CLI and installed Skills.
- LCA authentication content: run `scripts/oauth-doc-contract.test.mjs`; prove CLI/MCP/account/OpenAPI locale families contain OAuth/PKCE/revoke/headless facts, every remote MCP locale contains direct Supabase access JWT/JWKS, client-local refresh, Claude Code, Codex, Edge `getClaims()`, and `auth.uid()` plus `client_id` RLS. Every Codex example must use top-level `mcp_oauth_callback_url` and `mcp_oauth_callback_port`, a per-server public `oauth.client_id`, and the MCP `oauth_resource` before `codex mcp login`; the documented base plus deterministic server callback ID must equal the registered Supabase redirect. Command-only setup with an unspecified callback is forbidden. Also prove no locale contains the retired broker architecture, LCA API-key assignment, demo, or manual bearer setup; reject the executable zh/en/de/fr forbidden-generation fixtures and six forbidden credential screenshots. Then run lint, links, and the complete build.
- Toolchain, package manager, environment checker, or CI actions: run a clean frozen install, `pnpm test:env`, `pnpm test:toolchain`, lint, typecheck, and the complete static build. Node must satisfy `>=24.18.0 <25`; EdgeOne must use `24.18.0` plus direct `pnpm install --frozen-lockfile`, local `.nvmrc` must select major `24`, reviewed GitHub workflows remain on `24.19.0`, pnpm stays exactly `11.24.0`, TypeScript exactly `7.0.2`, and markdownlint exactly local `0.24.0`; external actions must use reviewed executable commit SHAs.
- Links, anchors, navigation, or assets: run link unit tests and the complete build. `check:links` must report zero missing pages, fragments, or local assets, zero path-relative document links, zero source-locale mismatches, and identical normalized internal-document target sets across the four variants of each page.
- Docs-impact screenshots: the mapped/replay worker runs `pnpm test:screenshots`, then invokes `pnpm check:screenshots -- --manifest <visual-result.json> --diff-file <name-status> --base-ref <ref> --json`. Both `fumadocs-localized-v1` (per-locale `<semantic>-<locale>.png` for `ui-localized` captures and shared `<semantic>.png` for `neutral` captures) and retained `fumadocs-shared-v1` are validated across all four locale siblings. Replacement must use new content-addressed hash path(s) and may delete previous asset(s) (single legacy `previousAsset` or four-locale `previousAssets`) only after all remaining MDX references are gone; reuse must not mutate any asset. `scripts/check-screenshots.test.mjs` also verifies that `manifests/screenshots/classification.json` covers every PNG under `public/assets/docs/`.
- Layout, CSS, brand, search dialog, or responsive behavior: run typecheck and build, then inspect a real browser at 390px, 1440px, 1633px, 2048px, and 2560px in light and dark themes. Confirm keyboard focus, language switching, search, mobile menu, and zero horizontal overflow.
- Landing visual and entry-point contract: assert `data-hero-signature="lca-concept-map"`, exactly one `data-primary-action`, one `data-home-technical` group with exactly two locale-aligned `data-home-technical-link` routes, one safe external action to the TianGong LCA platform, one static SSR `data-home-siblings="true"` footer linking to all five canonical sibling hosts (Portal, Prism, TIDAS, PCR, LCDN) with zero non-canonical `/zh/` home aliases, `WebSite` JSON-LD with `"publisher": { "@id": "https://www.tiangong.earth/#organization" }`, `<meta name="applicable-device" content="pc,mobile">`, and a single semantic HTML `main`. The external action must open a new browsing context with both `noreferrer` and `noopener`; the primary action must compute to `background-image: none`, `box-shadow: none`, and `transform: none`; the Next signature must not match the TIDAS hero signature.
- LCA concept geometry: while the hero is in two-column mode, the rightmost rendered title glyph must remain inside `[data-hero-copy]` and at least 24px away from `[data-concept-map]`; `[data-concept-connector]` must retain a rendered stroke width of at least 1.2px.
- Documentation-root hub: all four `/{lang}/docs/` outputs must contain `[data-docs-portal="lca-task-hub"]` and `[data-docs-portal-map="lca-task-route"]`; each portal link must remain inside its locale, resolve successfully, remain visible at 390px, and produce no horizontal overflow at 390px, 1440px, 1633px, 2048px, or 2560px in light and dark themes.
- Quick-start route: all four `/{lang}/docs/quick-start/` outputs must contain `[data-quick-start-guide="first-session-route"]`, `[data-quick-start-map="three-stage-onboarding"]`, one solid application entry action, and the same canonical onboarding/task targets. Browser proof must show readable completion cues, visible keyboard focus, no fixed-height overlap in German or French, and no horizontal overflow at the standard five widths in both themes.
- Automatic category directories: all 52 localized directories (the ten existing category directories—including `database`—plus the three tool-guide roots, across four locales) must expose `[data-category-directory]` and a `data-category-count` equal to the non-index, non-separator (`---...---` Fumadocs section headers excluded) entries in their localized `meta*.json`. Every meta target must be emitted in order with a localized title and non-empty metadata or first-paragraph summary. Browser proof must cover the two-column User Guide and a nested-folder category, with no self-links, empty grid cells, overlap, or horizontal overflow.
- Source-derived publication inventory: search records and llms must equal the full indexable MDX URL set; the sitemap must equal every real source page plus the default landing page and each non-default locale landing page. The explicit `/zh/` home shares canonical `/`, so it appears in no sitemap entry or hreflang map while remaining exported and keeping its retired-path 404 neighbours. Sitemap entries carry no `lastmod` while the build exposes a single source epoch. Static search must parse the advanced multilingual `docs.docs` store, require exact normalized URLs from `type: page` records, and validate their locale. Substring matches, child URLs, heading/text links, and token/ID metadata cannot prove a missing guide root. Keep the parent-missing/child-present regression and malformed-store/locale tests. Static page records must equal the full source inventory, and retired URLs must be absent from page, heading, and text records. Verify guide discovery in production locale-filtered Algolia. Ordinary additions leave the retained route and retired-path baselines unchanged, and no hosting locale redirects may be added.
- Explicit chapter retirement: remove every locale source, navigation entry, and public reference; remove exclusive media only after checking retained sources. Move precisely those positive route entries to the deny contract, preserving unrelated requirements and shared assets. `scripts/public-doc-inventory.test.mjs` guards the retired Knowledge Base MCP family and retained LCA/CLI/Skills/tidas routes. The deployment reconciliation checks all four retired URLs and four exclusive screenshots return HTTP 404 before production search/AI refresh. No redirects, compatibility copies, or service/infrastructure retirement are implied.
- Static SEO artifact check: the required-check job checks the generated `scripts/vendor/workspace-seo/` snapshot against its `manifest.json` and runs that same local checker against the built `out/` (`--origin http://localhost:3000`, `--root out`, `--artifact-indexing disabled`) instead of rebuilding, and uploads `seo-report.json` with `if: always()`. CI must fetch no external action and hold no token, because the workspace source repository is private; the snapshot is read-only here and is refreshed only by the workspace-side export. A matching local digest proves the committed bytes are intact, not their origin — only the workspace export, comparing the selected Git blob, attests the private source commit. Provider ownership verification is gated here too: with `BAIDU_SITE_VERIFICATION` set the sampled pages must carry that exact code, and with it unset no page may publish one. CI sets a non-production fixture value on the build step, so the configured path is exercised end to end while the real code stays a deployment-only value that is never committed. The marker is published at build time, because a static export freezes metadata once.
- Metadata or route changes: inspect generated HTML for canonical, `x-default`, all real locale alternatives, and Open Graph image metadata; confirm sitemap entries and negative 404 contracts. `scripts/seo-policy.test.mjs` pins the home/alias mapping, the authored/derived/unresolved summary rules, the explicit Chinese home and no-locale-redirect contract, and the route manifest flags without a browser; the complete build's `verify:out` proves the exported pages and sitemap. `verify:out` also measures description coverage and prints the sorted list of URLs that have no page-specific description: those pages inherit the layout site description, so they are **editorial content debt to report, never a gate to hide and never a reason to noindex or block a page**. Do not claim description coverage from a generic site-level fallback, and do not weaken an existing check to silence the list. Verify the hosted `/zh/` response remains an explicit Chinese page with canonical `/` and is not redirected to the neutral root. The local browser suite proves neutral-entry negotiation separately; a deployed request must confirm hosting has no retained locale redirect.
- Production publishing or search reconciliation: run the complete build, verify deployed `/llms.txt` and `/search-records.json` expose the expected SHA, assert indexable robots/canonical metadata, then confirm locale-isolated Algolia search.
- Preview reconciliation: assert the same deployed SHA but require `Disallow: /`, page `noindex`, and production-origin canonical/sitemap URLs; confirm the production-state job is skipped.
- Governance: validate and lint Docpact after the implementation diff is final.

## Docpact

```bash
scripts/docpact validate-config --root . --strict --format json
scripts/docpact lint --root . --base origin/main --head HEAD --mode enforce --format json
```

Use an absolute root when invoked outside the repository. Save a report only when diagnostics need drill-down.

## Local pre-push gate

```bash
./scripts/install-git-hooks.sh
```

The hook runs strict configuration validation and enforced documentation-governance lint against `origin/main` by default.

Foundry guide CI checks all four localized navigation entries and requires every task-start example to equal the exact qualified public specimen. Maintainer qualification parses that specimen through the published Foundry 0.1.7 public parseFoundryTaskStartSpec export; changing the specimen requires repeating that owner-parser check. CI rejects any locale or field drift without copying the runtime validator. The full build must include the new routes in static output, links, search/llms and sitemap. Rendered preparation pages, actual F1/C1/Skills installation, official login and bounded end-to-end task evidence are recorded in #193 and workspace #980; new changes rerun affected checks.

The managed Foundry guide binds released Foundry 0.1.7 with CLI 0.1.13, Node 24.19.0, TIDAS 0.3.0 and merged Skills 0a33db1. Skills-specific login examples use CLI 0.1.13 and the independently installed current package fingerprint; the separate standalone CLI 0.1.8 and TIDAS 0.2.1 tutorials retain their existing owned baseline. Migration remains conservative for sealed/attempted/unclassified tasks, and task runtime binding can reject older readers even when workspace read compatibility is valid.

## Context7 service key and source repository identity

The Context7 refresh in `reconcile-docs.yml` posts `libraryName` to the provider refresh API. The verified migrated service key is `/tiangong-lca/docs`, matching the public library's canonical GitHub source. Production recovery for docs #201 confirmed that the old key returns HTTP 400 with an explicit repository-moved response; an old library remaining discoverable does not prove it can still be refreshed. Both the workflow default and `context7.json` registration URL use the verified new key. The public ownership key remains unchanged.

The workflow rejects values outside the two-segment `/owner/repo` form before building the request and honors `vars.CONTEXT7_LIBRARY_NAME` for another provider-verified key. Repository identity governs Git admission and Docpact independently of that override. Production refresh runs only in the `production` environment on `main`-derived reconciliation; preview runs never write. A queued refresh or rate-limit response is recorded as such and does not by itself prove ingestion of the latest source.

## Generated shared SEO checker

The workspace source repository is private. Public CI runs the generated
`scripts/vendor/workspace-seo/check.py` snapshot locally, verifies its SHA-256
against `manifest.json`, and retains the JSON report. It does not fetch a private
GitHub Action or require a PAT. The snapshot is maintained only in workspace
source; do not edit its generated bytes in this repository. Its files use LF
checkout rules so the receipt is portable. Python 3.10 or later is sufficient.

From an authorized workspace checkout, update or verify this consumer with
`python3 scripts/seo/export.py --commit <reviewed-full-sha> --target <child-root>`
(add `--check` for read-only exact-source verification). The public CI hash
check proves local integrity, not the private source identity; workspace
integration additionally compares the selected Git blob.

## Browser language preference checks

Run `scripts/locale-preference.test.mjs` through `pnpm test`, then typecheck and the full static build. Browser proof covers ordered regional preferences, unsupported-language English fallback, remembered manual choice on a fresh root visit, query/fragment preservation, explicit `/zh/` and localized deep links, and blocked storage access. Confirm only manual choices write `tiangong.manual-language`, that the explicit Chinese home remains Chinese after refresh, and that its canonical stays `/` while sitemap/hreflang omit the duplicate.

Run the browser regression against a served static export with `node scripts/test-locale-browser.mjs <preview-origin>`. It uses an existing Playwright installation; set `PLAYWRIGHT_MODULE` to its absolute module entry when the package is outside the repository. The thirteen desktop/mobile cases cover real language-switcher clicks, new tabs, regional preferences, query/fragments, explicit Chinese homes and documents, storage getter/read/write failures, and browser back/forward.
