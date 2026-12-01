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
lastReviewedAt: 2026-11-27
lastReviewedCommit: 0e4fa3ee502e26bf05f47d2fb55c9fcd2c2994b1
lastReviewedNote: "Docs #239 / original PR #233: reviewed pnpm/setup v3.1.2 executable fa36a5e and the exact action expectation correction. Node/pnpm/TypeScript pins, complete action enumeration, cache inputs, frozen graph, locale/static/search/SEO checks and publication boundaries remain unchanged. Newer upstream v3.2.0 is outside this original-proposal repair; hosted and deployment qualification remain separate."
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

Audited during Issue #264 (`Database & Methodology` deepening, verified against `platform@d0473dec5` and `worker@202bcb1`):

1. **Worker provider-linking diagnostics not surfaced in `platform` web UI** (`worker/docs/provider-linking.md@202bcb1`, `platform/src/**@d0473dec5`):
   - `docs/content/docs/database/supply-markets*.mdx` previously instructed readers to inspect provider fallback counts and diagnostic codes (`rejected_non_reference_only`, `lineage_overlap_requires_binding`, `volume_fallback_to_one_count`) in a web UI diagnostic panel. Those diagnostics exist only in Worker snapshot/readiness/decision artifacts and are not rendered in `platform/src`.
   - Also, default `split_by_process_volume` (`volume-lineage-evidence-v2`) no longer prioritizes same-`model_id` candidates ahead of geography tiers; legacy docs across `database/supply-markets`, `database/glossary`, `faq/system-models`, `user-guide/lcia`, and `user-guide/process-analysis` still describe the retired same-`model_id` priority.
   - Disposition: `database/*` pages are corrected in Issue #264; `faq/system-models`, `user-guide/lcia`, and `user-guide/process-analysis` are scheduled for Phase 5 editorial revision.
2. **Removed submission-time numerical stability gate vs. manual Review Admin quality diagnostic** (`worker/docs/review-quality-diagnostic-contract.md@202bcb1`):
   - Production `review_submit_gate_runner` has been removed; submitting a process for review no longer enqueues or waits on a blocking numerical stability gate. Review Admins instead trigger a manual, informational, non-blocking `review.quality_diagnostic` across pending (`state_code = 20`) and open (`state_code = 100`) processes.
   - `content/docs/user-guide/create-my-data*.mdx` still describes submission-time numerical stability gate status messages.
   - Disposition: `database/*` pages reflect the current non-blocking Review Admin diagnostic in Issue #264; `user-guide/create-my-data*.mdx` will be updated in Phase 5 (`user-guide` revision).
3. **LCIA incomplete-coverage UI display boundary** (`platform/docs/agents/lcia-calculation-evidence.md:75@d0473dec5`):
   - While missing characterization factors are never treated as zero and are recorded in calculation evidence artifacts (`lca.calculation_evidence.v2`), the web UI intentionally does not render an incomplete-coverage banner, gap counter, or replacement warning on the result view.
   - Disposition: Clarified in `database/lcia-methods*.mdx` and `database/overview*.mdx` in Issue #264; `user-guide/lcia*.mdx` will be aligned in Phase 5.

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
