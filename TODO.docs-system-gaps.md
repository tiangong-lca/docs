---
title: Docs/System Gap TODO
docType: backlog
scope: repo
status: active
authoritative: false
owner: next-docs
language: en
whenToUse:
  - when durable drift is found between public documentation and shipped TianGong LCA behavior
  - when validation reveals a user-facing documentation gap that cannot be completed in the current change
whenToUpdate:
  - when a gap is discovered, reprioritized, verified, completed, or moved to a tracked issue
checkPaths:
  - TODO.docs-system-gaps.md
  - content/docs/**
  - app/**
  - components/**
  - lib/**
lastReviewedAt: 2026-12-01
lastReviewedCommit: f7381c747285bf454d2fb1e30fdbf653d78a35cc
lastReviewedNote: "Docs #264 (Phase 4): expanded Database & Methodology to 21 logical pages across 4 locales (84 MDX + 4 Fumadocs separators), adjudicated and applied all 259 Round-2 DeepSeek review findings, synced 261 platform UI label keys (3,052 verified bindings), emptied scripts/editorial-baseline.json to {} across all 348 MDX files, achieved 348/348 authored page descriptions, updated editorial-style.md/terminology.json/verify-out.mjs/TODO.docs-system-gaps.md. Existing locale, routing, build, and publication contracts remain unchanged."
related:
  - AGENTS.md
  - README.md
  - docs/agents/repo-architecture.md
---

## Docs/System Gap TODO

This is the durable repository-local backlog for differences between:

- public documentation in `tiangong-lca-next-docs`;
- shipped product behavior in `../platform`.

GitHub issues and pull requests own tracked delivery. This file is for newly discovered product/documentation drift that is not yet represented by an executable issue.

## Rules

- Verify ambiguous behavior in the product repository or live product before documenting it.
- Identify the affected product file or route and all four public locale files.
- Record the user impact, expected documentation outcome, and verification evidence.
- If the gap is partially addressed, keep the remaining work here or move it to a tracked issue during the same session.
- Remove completed detail after the durable issue or pull request contains the resolution; Git history preserves the timeline.

## Active backlog

Audited during Issue #264 (`Database & Methodology` Round-2 adjudication, verified against `platform@d0473dec5`). The three prior documentation/product drifts from initial Issue #264 audit (Worker provider-linking diagnostics & retired same-`model_id` priority, removed submission-time numerical stability gate vs. manual Review Admin quality diagnostic, and LCIA incomplete-coverage UI display boundary) are now aligned across `database/*` (`#264`), `faq/system-models*` (`#267`), and `user-guide/*` (`#269`).

Remaining upstream `platform` `zh-CN` i18n label issues preventing `{/*ui:...*/}` binding on two specific strings:

1. **`zh-CN` elementary-flow dataset type label (`platform/src/locales/zh-CN/pages_flow.ts`)**:
   - Key `pages.flow.view.modellingAndValidation.typeOfDataSet.elementaryFlow` currently ships as `'基础流'`, whereas controlled terminology (`docs/agents/terminology.json`) standardizes on `'基本流'` and forbids `'基础流'`.
   - Affected docs: `content/docs/database/naming-classification.{mdx,en,de,fr}.mdx` (currently uses controlled prose `'基本流'` without `{/*ui:...*/}` binding until `platform` aligns `zh-CN`).
2. **`zh-CN` independent internal review label trailing whitespace (`platform/src/locales/zh-CN/pages_process.ts`)**:
   - Key `pages.process.view.modellingAndValidation.validation.review.type.independentInternalReview` currently ships with a trailing space (`'独立内部审查 '`), which violates Markdown emphasis formatting (`MD037`) when bound in bold.
   - Affected docs: `content/docs/database/data-quality.{mdx,en,de,fr}.mdx` (lists all six TIDAS review types in plain prose until `platform` trims the trailing whitespace).

## Current maintenance baseline

- Four complete locales: Chinese source plus English, German, and French translations.
- Static root `/` retains the Chinese canonical home. Neutral browser entry selects manually saved language, ordered supported browser languages, then English; explicit `/zh/` remains Chinese with canonical `/`. Hosting has no locale redirects, while retired paths keep their 404s.
- Canonicals, hreflang, the sitemap and Open Graph metadata are build-gated: each canonical URL is listed once with reciprocal alternates, `lastmod` is omitted rather than faked from one build epoch, and pages without a page-specific description are reported as editorial content debt instead of being filled with a site-level default.
- Provider ownership verification is environment-supplied and gated exactly: a configured code is published verbatim and an unset environment must publish no marker.
- Generated routes, public endpoints, search records, AI index, metadata, local links, fragments, and assets are build-gated.
- The required-check job additionally runs the generated shared SEO checker snapshot (`scripts/vendor/workspace-seo/`, checked against its manifest) over the already-built `out/`. That snapshot is generated tooling from the private workspace source: it is consumed read-only and replaced only by a workspace-side export, never by a local edit.
- Docs-impact screenshots are gated as shared content-addressed assets with complete four-locale MDX bindings and safe add/replace/reuse semantics.
- Visual changes require real-browser inspection at mobile, desktop, ultra-wide, light, and dark states.
- EdgeOne reconciliation validates source identity and indexing policy for both allowlisted origins; preview canonicalizes to production, and only production may mutate Algolia or Context7 state.
