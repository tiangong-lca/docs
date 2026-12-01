---
title: next-docs Editorial Style Guide
docType: guide
scope: repo
status: active
authoritative: true
owner: next-docs
language: en
whenToUse:
  - when drafting, revising, or translating public MDX pages under content/docs/**
  - when reviewing prose register, terminology, UI label accuracy, internal identifiers, or screenshot captions
whenToUpdate:
  - when editorial rules, locale conventions, UI-label marker syntax, or automated lint checks change
checkPaths:
  - docs/agents/editorial-style.md
  - docs/agents/terminology.json
  - scripts/editorial-terms.json
  - scripts/editorial-baseline.json
  - scripts/check-editorial.mjs
  - scripts/check-ui-labels.mjs
  - scripts/sync-ui-labels.mjs
  - manifests/ui-labels/**
lastReviewedAt: 2026-11-30
lastReviewedCommit: f71d3c06d59482a83b162d5ec8ec9603b7d2372d
lastReviewedNote: "Docs #261: initial authoritative editorial style guide for four-locale public TianGong LCA documentation."
related:
  - AGENTS.md
  - .docpact/config.yaml
  - docs/agents/terminology.json
  - docs/agents/repo-validation.md
---

## Editorial style guide

This guide defines the writing, terminology, formatting, UI-label, technical-reference, and factual-evidence contract for public documentation under `content/docs/**` across all four locales (`zh`, `en`, `de`, `fr`). It is an internal authoring contract excluded from Context7 and public search indexes.

## 1. Register, Voice, and Normative Language

- Write in a neutral technical reference-manual register: clear, direct, and verifiable.
- Avoid promotional hype, blog-style openers, conversational reassurance, and vague intensifiers.
- Reserve strong normative wording (`必须` / `must` / `muss` / `doit`, `绝不` / `never` / `niemals` / `jamais`, `务必`, `严格`) strictly for:
  1. real hard system guards enforced in code or schemas; or
  2. cited external normative requirements (for example ISO 14040/14044, EN 15804, or TIDAS schema rules).
- State product boundaries plainly. If a feature is not implemented (for example Monte Carlo uncertainty propagation or automatic DOI minting), say so directly instead of hedging or implying roadmap behavior.

### Banned Filler Phrases

The automated editorial checker (`scripts/check-editorial.mjs`, configured by `scripts/editorial-terms.json`) rejects promotional or filler phrases in prose outside code blocks:

- `zh`: `一次讲透`, `讲透`, `一目了然`, `请牢记`, `全面解析`, `众所周知`, `毫无疑问`
- `en`: `once and for all`, `crystal clear`, `rest assured`, `seamless`, `seamlessly`, `cutting-edge`, `world-class`
- `de`: `ein für alle Mal`, `glasklar`, `nahtlos`
- `fr`: `une bonne fois pour toutes`, `limpide`, `sans couture`

## 2. Structure and Headings

- Never add manual numbers to headings (`## 一、...`, `## 1. ...`, `### 1. ...`). Use descriptive headings; rely on document order and sidebar hierarchy instead.
- Keep heading depth, order, and section correspondence aligned across `page.mdx`, `page.en.mdx`, `page.de.mdx`, and `page.fr.mdx` so readers switching languages land on equivalent structure.
- Provide an authored frontmatter `description` on every public page (concise summary of scope, avoiding site-default fallback).

## 3. Locale Typography and Formatting Conventions

- **Chinese (`zh`)**:
  - Use full-width Chinese punctuation (`，`, `。`, `：`, `；`, `（`, `）`, `“`, `”`) in Chinese prose.
  - Insert a single half-width space between CJK characters and Latin words or Arabic numerals (for example `TianGong LCA 平台`, `25 项方法`), except adjacent to full-width punctuation.
  - Insert a half-width space between numbers and physical units (`100 kWh`, `1 kg`), while keeping `%` attached (`100%`).
- **English (`en`)**:
  - Use concise international technical English with consistent sentence-case headings and standard ASCII or typographic punctuation.
  - Use a decimal point in numbers (`0.5 kg`) and a space before physical units (`100 kWh`), with `%` attached (`100%`).
- **German (`de`)**:
  - Use formal address (`Sie`) consistently across reader-facing instructions.
  - Use a decimal comma in prose quantities (`1,5 kg`, `0,05`) while keeping code/JSON literals verbatim (`0.5`).
  - Use established German LCA terms from `docs/agents/terminology.json` (for example `Ökobilanz (LCA)`, `Sachbilanz (LCI)`, `Wirkungsabschätzung (LCIA)`).
- **French (`fr`)**:
  - Use formal address (`vous`) consistently across reader-facing instructions.
  - Follow French punctuation spacing (space before `:`, `;`, `?`, `!`, and guillemets `« … »`) and use a decimal comma in prose quantities (`1,5 kg`, `0,05`) while keeping code/JSON literals verbatim.
  - Use established French LCA abbreviations (`ACV`, `ICV`, `ÉICV`) defined in `docs/agents/terminology.json`, introducing the English equivalent in parentheses only where helpful for cross-tool recognition.

## 4. Controlled Four-Locale Terminology

- `docs/agents/terminology.json` is the authoritative glossary for recurring LCA and TianGong platform concepts across `zh`, `en`, `de`, and `fr`.
- Every concept entry specifies the preferred term per locale, forbidden variants (checked by `scripts/check-editorial.mjs`), and a plain definition.
- When a concept has competing synonyms in existing drafts (for example Chinese `年供应量` vs. `年产量`), standardize on the preferred term recorded in `docs/agents/terminology.json` (`年产量` for process annual production volume).

## 5. UI Labels and Platform Locale Binding

- Every platform UI control name (button, tab, menu item, column heading, dialog title) in prose must match the exact shipped label for that page's locale in `platform/src/locales/{zh-CN,en-US,de-DE,fr-FR}/`.
- Format verified UI labels in bold immediately followed by a spaceless MDX comment binding the platform locale key:

  ```mdx
  **保存**{/*ui:pages.button.save*/}
  **Save**{/*ui:pages.button.save*/}
  **Speichern**{/*ui:pages.button.save*/}
  **Enregistrer**{/*ui:pages.button.save*/}
  ```

- Omit interior spaces inside `{/*ui:...*/}` so `markdownlint` (`MD037/no-space-in-emphasis`) stays clean while MDX strips the comment completely from rendered HTML and search indexes.
- Refresh the checked-in label snapshot with `node scripts/sync-ui-labels.mjs --platform ../platform` whenever adding new `{/*ui:...*/}` keys; `pnpm check:ui-labels` validates every bound label against `manifests/ui-labels/platform-labels.json`.

## 6. Internal Identifiers and Per-Page Technical Reference Appendix

- Do not place internal database columns, worker diagnostic codes, role slugs, schema version tokens, or raw XML/JSON field identifiers (for example `state_code`, `split_by_process_volume`, `rejected_non_reference_only`, `lineage_overlap_requires_binding`, `data_product_manager`, `lcia.static_cache_bundle.v1`, `canonicalContentHash`, `contentSha256`, `managerAttestation`, `meanAmount`, `resultingAmount`, `@multiplicationFactor`) inside body prose.
- Explain behavior in plain language in the body of the page.
- When readers, operators, or API/CLI users may encounter those identifiers in logs, exports, manifests, or diagnostics, collect them in a single final appendix at the bottom of the page using the exact locale heading:
  - `zh`: `## 技术参考`
  - `en`: `## Technical reference`
  - `de`: `## Technische Referenz`
  - `fr`: `## Référence technique`
- Format the appendix as a three-column table using the canonical locale headers and naming only user-accessible surfaces (UI screens, exported files/JSON/ZIP, calculation evidence reports, CLI output/help — never internal private repository paths) in column 3:
  - `zh`: `| 标识符 | 通俗含义 | 用户可能在何处看到 |`
  - `en`: `| Identifier | Plain meaning | Where a user can encounter it |`
  - `de`: `| Bezeichner | Verständliche Bedeutung | Wo Nutzende ihm begegnen können |`
  - `fr`: `| Identifiant | Signification simple | Où l’utilisateur peut le rencontrer |`

## 7. Fact Traceability and Drift Governance

- Every behavioral claim about the platform UI must trace directly to `platform/src/**` and its locale catalogs.
- Behavior that exists only in backend workers, release pipelines, or database schemas (for example solver diagnostic fields not surfaced in the web UI) must be described accurately as backend/worker behavior rather than a web UI screen.
- When auditing or updating documentation reveals a mismatch between shipped behavior and documented expectations, record it in `TODO.docs-system-gaps.md` during the same session.

## 8. Images, Screenshots, and Alt Text

- Every Markdown image must include concise, descriptive alt text in the page's locale describing what the reader sees; empty alt syntax (`![](...)`) is forbidden.
- Introduce or follow every screenshot with at least one sentence explaining the relevant UI area or decision it illustrates.
- Never publish personal emails, phone numbers, personal account names, or tokens in screenshots; redact or capture from a dedicated sanitized account.

## 9. Enforcement and Baseline Policy

- `pnpm check:editorial` (`scripts/check-editorial.mjs`) checks:
  1. banned filler phrases (`banned-phrases`);
  2. internal identifiers outside the locale technical-reference appendix (`internal-identifiers`);
  3. forbidden terminology variants from `docs/agents/terminology.json` (`forbidden-terminology`);
  4. empty image alt text (`empty-image-alt`);
  5. manual heading numbering (`manual-heading-numbering`).
- `pnpm check:ui-labels` (`scripts/check-ui-labels.mjs`) validates every `**Label**{/*ui:key*/}` reference against `manifests/ui-labels/platform-labels.json`.
- `scripts/editorial-baseline.json` temporarily records pre-existing legacy violations by rule so new pages and edited pages cannot regress. The checker fails if a baselined file has already been cleaned without removing its entry, ensuring the baseline shrinks strictly monotonically to `{}`.
