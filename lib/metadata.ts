export {
  applicableDeviceMetadata,
  breadcrumbJsonLd,
  breadcrumbTrail,
  homePath,
  languageAlternates,
  localeMetadata,
  maximumPageDescriptionLength,
  organizationEntityId,
  pageDescription,
  siblingSites,
  siteOrigin,
  siteVerificationMetadata,
  websiteJsonLd,
  withTrailingSlash,
} from '@/lib/seo-policy.mjs';

export function pageImagePath(lang: string, slugs: string[]): string {
  return `/${['og', lang, 'docs', ...slugs, 'image.png'].filter(Boolean).join('/')}`;
}
