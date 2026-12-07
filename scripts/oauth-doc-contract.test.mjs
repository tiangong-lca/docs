import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { toolGuideSections } from '../lib/public-doc-inventory.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const locales = ['', '.en', '.de', '.fr'];

function read(relativePath) {
  return readFileSync(path.join(root, relativePath), 'utf8');
}

const cliPages = locales.map((locale) => `content/docs/integration/cli/authentication${locale}.mdx`);
const cliStartPages = locales.map((locale) => `content/docs/integration/cli/getting-started${locale}.mdx`);
const guidePages = locales.flatMap((locale) => ['cli', 'skills'].flatMap((section) =>
  toolGuideSections[section].map((slug) => `content/docs/integration/${section}/${slug}${locale}.mdx`),
));
const mcpPages = locales.map((locale) => `content/docs/integration/mcp-lca-remote${locale}.mdx`);
const accountPages = locales.map(
  (locale) => `content/docs/user-guide/account-profile${locale}.mdx`,
);
const importPages = locales.map(
  (locale) => `content/docs/openapi/tidas-package-import${locale}.mdx`,
);
const authPages = [...guidePages, ...mcpPages, ...accountPages, ...importPages];
const forbiddenCredentialSetup =
  /TIANGONG_LCA_API_KEY\s*=|USER_API_KEY|oauth\/demo|Generate\s+(?:an?\s+)?API[- ]?Key|生成\s*API[- ]?Key|API[- ]?Key\s*生成|API[- ]?(?:Key|Schlüssel)\s+generieren|G[eé]n[eé]rer\s+(?:une\s+)?cl[eé]\s+API|Authorization.*Bearer XXX|Exchange Authorization Code|Exchange for tokens/iu;
const forbiddenMcpBroker =
  /opaque\s+(?:MCP\s+)?token|不透明\s*MCP\s*token|undurchsichtig(?:es|e|en)?\s+MCP-Token|jeton\s+MCP\s+opaque|encrypted\s+Supabase\s+session|加密的\s*Supabase\s+session|verschlüsselte\s+Supabase-Sitzung|session\s+Supabase\s+distincte\s+et\s+chiffrée|MCP_AUTH_MODE|UPSTASH_REDIS|auth:mcp-oauth|OAuth\s+broker/iu;

test('forbidden API-key generation fixtures are rejected in every locale', () => {
  for (const [locale, fixture] of [
    ['en', 'Generate API Key'],
    ['zh', '生成 API Key'],
    ['de', 'API-Key generieren'],
    ['fr', 'Générer une clé API'],
  ]) {
    assert.match(fixture, forbiddenCredentialSetup, locale);
  }
});

test('LCA auth pages contain no password-equivalent setup path', () => {
  for (const locale of locales) {
    assert.ok(
      authPages.includes(`content/docs/integration/skills/foundry${locale}.mdx`),
      `foundry${locale}.mdx must be covered by the OAuth contract gate`,
    );
  }
  for (const relativePath of authPages) {
    assert.doesNotMatch(read(relativePath), forbiddenCredentialSetup, relativePath);
  }
  for (const relativePath of [
    'public/assets/docs/861a547c/11.png',
    'public/assets/docs/47aed1f7/10.png',
    'public/assets/docs/916b64ab/account-api-key-tab.png',
    'public/assets/docs/78a6dc92/account-profile-1.png',
    'public/assets/docs/b56ae1db/15.png',
    'public/assets/docs/ef53e152/17.png',
  ]) {
    assert.equal(existsSync(path.join(root, relativePath)), false, relativePath);
  }
});

test('every CLI locale documents browser login, local status, live doctor, and headless limits', () => {
  for (const relativePath of cliPages) {
    const text = read(relativePath);
    assert.match(text, /TIANGONG_LCA_OAUTH_CLIENT_ID/u, relativePath);
    assert.match(text, /tiangong-lca auth status --json/u, relativePath);
    assert.match(text, /tiangong-lca auth login/u, relativePath);
    assert.match(text, /tiangong-lca auth doctor-auth --json/u, relativePath);
    assert.match(text, /TIANGONG_LCA_ACCESS_TOKEN/u, relativePath);
    assert.match(text, /client-credentials/iu, relativePath);
  }
});

test('CLI first-login examples are pinned and do not require public environment placeholders', () => {
  for (const relativePath of cliStartPages) {
    const text = read(relativePath);
    const blocks = [...text.matchAll(/```(?:bash|shell|text)\n([\s\S]*?)```/gu)].map((match) => match[1]);
    const firstLogin = blocks.find((block) => /tiangong-lca auth login/u.test(block));
    assert.ok(firstLogin, `${relativePath}: missing executable first-login example`);
    assert.match(firstLogin, /@tiangong-lca\/cli@0\.1\.8/u, relativePath);
    assert.doesNotMatch(firstLogin, /TIANGONG_LCA_(?:API_BASE_URL|SUPABASE_PUBLISHABLE_KEY|OAUTH_CLIENT_ID)\s*=/u, relativePath);
    assert.doesNotMatch(text, /@tiangong-lca\/cli@latest/u, relativePath);
    assert.doesNotMatch(text, /TIANGONG_LCA_(?:API_BASE_URL|SUPABASE_PUBLISHABLE_KEY|OAUTH_CLIENT_ID)\s*=/u, relativePath);
    assert.match(text, /\/integration\/cli\/authentication\//u, relativePath);
  }
  for (const relativePath of cliPages) {
    const text = read(relativePath);
    assert.match(text, /http:\/\/127\.0\.0\.1:49191\/oauth\/callback/u, relativePath);
    assert.match(text, /TIANGONG_LCA_AUTH_MODE=access-token/u, relativePath);
    assert.ok(text.indexOf('tiangong-lca auth login') < text.indexOf('TIANGONG_LCA_API_BASE_URL='), relativePath);
  }
});

test('every remote MCP locale documents direct Supabase JWT, effective Codex callback, RLS, and revocation', () => {
  for (const relativePath of mcpPages) {
    const text = read(relativePath);
    assert.doesNotMatch(text, forbiddenMcpBroker, relativePath);
    assert.match(text, /oauth-protected-resource\/mcp/u, relativePath);
    assert.match(text, /S256/u, relativePath);
    assert.match(text, /Dynamic Client Registration/u, relativePath);
    assert.match(text, /Supabase access JWT/u, relativePath);
    assert.match(text, /Supabase JWKS/u, relativePath);
    assert.match(text, /getClaims\(\)/u, relativePath);
    assert.match(text, /auth\.uid\(\)/u, relativePath);
    assert.match(text, /client_id/u, relativePath);
    assert.match(text, /Claude Code/u, relativePath);
    assert.match(text, /claude mcp add/u, relativePath);
    assert.match(text, /Codex/u, relativePath);
    assert.match(text, /codex mcp login/u, relativePath);
    assert.match(text, /\[mcp_servers\.tiangong_lca\.oauth\]/u, relativePath);
    assert.match(text, /client_id = "<registered-codex-client-id>"/u, relativePath);
    assert.match(
      text,
      /mcp_oauth_callback_url = "http:\/\/127\.0\.0\.1:49193\/callback"/u,
      relativePath,
    );
    assert.match(text, /mcp_oauth_callback_port = 49193/u, relativePath);
    assert.match(
      text,
      /http:\/\/127\.0\.0\.1:49193\/callback\/sB-dwg9ebTQE/u,
      relativePath,
    );
    assert.doesNotMatch(text, /^callback_url\s*=/mu, relativePath);
    assert.match(
      text,
      /oauth_resource = "https:\/\/lcamcp\.tiangong\.earth\/mcp"/u,
      relativePath,
    );
    assert.doesNotMatch(text, /codex mcp add/u, relativePath);
    assert.match(text, /refresh token|Refresh-Token/iu, relativePath);
    assert.match(
      text,
      /Connected applications|已连接应用|Verbundene Anwendungen|applications connectées/iu,
      relativePath,
    );
  }
});

test('account and OpenAPI locale families expose connected-app and registered-client contracts', () => {
  for (const relativePath of accountPages) {
    const text = read(relativePath);
    assert.match(
      text,
      /Connected applications|已连接应用|Verbundene Anwendungen|Applications connectées/iu,
      relativePath,
    );
    assert.match(text, /auth login/u, relativePath);
    assert.match(text, /refresh|rafraîch|aktualis/iu, relativePath);
  }
  for (const relativePath of importPages) {
    const text = read(relativePath);
    assert.match(text, /OAUTH_ACCESS_TOKEN/u, relativePath);
    assert.match(text, /PKCE/u, relativePath);
    assert.match(text, /client-credentials/iu, relativePath);
  }
});
