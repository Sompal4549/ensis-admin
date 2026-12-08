import type { SitePageKey } from "./sitePagesApi";

export const PUBLIC_SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
/** The live website, for SEO → Canonical Tag → "Set Live" */
export const LIVE_SITE_URL = (process.env.NEXT_PUBLIC_LIVE_SITE_URL ?? "https://mokshavoyage.in").replace(/\/$/, "");

export type PageStatus = "Published" | "Draft";

export type PageType = "home" | "page" | "people";

export interface CmsPage {
  configKey?: string;
  id: number;
  title: string;
  slug: string;
  author: string;
  status: PageStatus;
  visibility?: "Public" | "Private";
  publishedAt?: string;
  lastUpdated?: string;
  seoScore: number;
  rating: "Excellent" | "Good" | "Needs Work";
  updated: string;
  updatedBy: string;
  type: PageType;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string;
    canonicalUrl?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    h1Tag?: string;
    breadcrumbName?: string;
    schemaMarkup?: string;
    robotsIndex?: boolean;
    robotsFollow?: boolean;
    canonicalTag?: string;
    openGraphTags?: string;
    isActive?: boolean;
  };
}
export function getCmsPageRouteKey(page: Pick<CmsPage, "title">): string {
  return page.title
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const routeAliases: Record<string, string> = {
  "home": "home2Page",
  "homepage": "home2Page",
};

export function findCmsPageByRouteKey(pages: CmsPage[], routeKey?: string): CmsPage | undefined {
  if (!routeKey) return undefined;
  const decoded = decodeURIComponent(routeKey).toLowerCase().trim();
  const numericId = Number(decoded);

  // 1. Numeric ID
  if (Number.isInteger(numericId)) {
    const byId = pages.find((p) => p.id === numericId);
    if (byId) return byId;
  }

  // 2. Direct alias mapping
  const aliasConfigKey = routeAliases[decoded];
  if (aliasConfigKey) {
    const byAlias = pages.find((p) => p.configKey?.toLowerCase() === aliasConfigKey.toLowerCase());
    if (byAlias) return byAlias;
  }

  // 3. Exact route key from title
  const byTitleRouteKey = pages.find((p) => getCmsPageRouteKey(p) === decoded);
  if (byTitleRouteKey) return byTitleRouteKey;

  // 4. Exact configKey
  const byConfigKey = pages.find((p) => p.configKey && p.configKey.toLowerCase() === decoded);
  if (byConfigKey) return byConfigKey;

  // 5. Full slug match (e.g. /participate/why-exhibit or participate/why-exhibit)
  const bySlug = pages.find((p) => {
    const cleanSlug = p.slug.replace(/^\//, "").toLowerCase();
    return cleanSlug && cleanSlug === decoded;
  });
  if (bySlug) return bySlug;

  // 6. Last segment of slug (e.g. "why-exhibit" matches "/participate/why-exhibit")
  const byLastSegment = pages.find((p) => {
    const cleanSlug = p.slug.replace(/^\//, "").toLowerCase();
    const lastPart = cleanSlug.split("/").pop()?.toLowerCase();
    return lastPart && lastPart === decoded;
  });
  if (byLastSegment) return byLastSegment;

  // 7. Slug with slashes converted to hyphens
  const byHyphenatedSlug = pages.find((p) => {
    const cleanSlug = p.slug.replace(/^\//, "").toLowerCase().replace(/\//g, "-");
    return cleanSlug && cleanSlug === decoded;
  });
  if (byHyphenatedSlug) return byHyphenatedSlug;

  // 8. Loose / partial search on routeKey or title
  const byPartial = pages.find((p) => {
    const pageRouteKey = getCmsPageRouteKey(p);
    return pageRouteKey.includes(decoded) || decoded.includes(pageRouteKey);
  });
  if (byPartial) return byPartial;

  return undefined;
}

type SettingsPageConfig = {
  publishedAt?: string;
  lastUpdated?: string;
  updatedBy?: string;
  status?: PageStatus;
  visibility?: "Public" | "Private";
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string;
    canonicalUrl?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    h1Tag?: string;
    breadcrumbName?: string;
    schemaMarkup?: string;
    robotsIndex?: boolean;
    robotsFollow?: boolean;
    canonicalTag?: string;
    openGraphTags?: string;
    isActive?: boolean;
  };
  sections?: Array<{ enabled?: boolean }>;
};

export function formatPublishDate(dateString?: string | Date): string {
  if (!dateString) return "Not published";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return String(dateString);
  return (
    date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) +
    ", " +
    date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  );
}

// Pages & CMS: the Home page (website "/home", edited by components/home2), then every other page
// and the site-wide header / footer details (edited by components/site-pages, lib/sitePagesApi)
const pageDefinitions = [
  ["home2Page", "Home", "/home", "home"],
  ["aboutUsPage", "About Us", "/about-us", "page"],
  ["servicesPage", "Our Services", "/services", "page"],
  ["internationalPage", "International", "/international", "page"],
  ["preBookingPage", "Pre-Booking", "/pre-booking", "page"],
  ["preBookingRegistrationPage", "Pre-Booking Registration", "/pre-booking-registration", "page"],
  ["donatePage", "Donate – Moksha Voyage", "/donate", "page"],
  ["volunteerPage", "Volunteer – Moksha Voyage", "/volunteer", "page"],
  ["mediaPage", "Media & Press – Moksha Voyage", "/media", "page"],
  ["mediaSocialReelsPage", "Social Media & Reels", "/media/social-media-reels", "page"],
  ["mediaTvVideoPage", "Media – TV & Video Coverage", "/media/tv-video", "page"],
  ["mediaPodcastPage", "Media – Podcasts & Audio", "/media/podcast", "page"],
  ["mediaEnquiriesPage", "Media Enquiries", "/media/enquiries", "page"],
  ["onlineNewsPage", "Online News Coverage", "/online-news", "page"],
  ["newspapersPage", "Moksha in the Newspapers", "/media/newspapers", "page"],
  ["audioPodcastsPage", "Audio & Podcasts", "/audio-podcasts", "page"],
  ["tvVideoPage", "TV & Video Coverage", "/tv-video", "page"],
  ["digitalCoveragePage", "Digital News Coverage", "/digital-coverage", "page"],
  ["businessMediaPage", "Business Media Coverage", "/business-media", "page"],
  ["serviceAreasPage", "Service Areas", "/service-areas", "page"],
  ["resourcesPage", "Resources", "/resources", "page"],
  ["contactUsPage", "Contact Us", "/contact-us", "page"],
  ["grievanceRedressalPage", "Grievance Redressal", "/grievance-redressal", "page"],
  ["privacyPolicyPage", "Privacy Policy", "/privacy-policy", "page"],
  ["siteLayoutPage", "Header, Footer & Contact Details", "/", "page"],
  ["termsPage", "Terms & Conditions", "/terms", "page"],
  // the individual service pages (/services/<slug>): backend page key = config key without "Page"
  ["serviceTransportationAndRepatriationPage", "Service – Transportation & Repatriation Services", "/services/transportation-and-repatriation", "page"],
  ["serviceAsthiVisarjanPage", "Service – Asthi Sanchayan & Visarjan Services", "/services/asthi-visarjan", "page"],
  ["serviceCremationAntimSanskarPage", "Service – Cremation & Antim Sanskar Services", "/services/cremation-antim-sanskar", "page"],
  ["serviceDocumentationLegalAssistancePage", "Service – Documentation & Legal Assistance Service", "/services/documentation-legal-assistance", "page"],
  ["serviceFloralDecorationVenuePage", "Service – Floral Decoration & Venue Service", "/services/floral-decoration-venue", "page"],
  ["serviceMortuaryPreservationPage", "Service – Mortuary & Preservation Services", "/services/mortuary-preservation", "page"],
  ["servicePanditPurohitSupportPage", "Service – Pandit & Ritual Support Service", "/services/pandit-purohit-support", "page"],
  ["servicePrePlanningAssistancePage", "Service – Pre-Planning Assistance Service", "/services/pre-planning-assistance", "page"],
  ["serviceReligiousRitualsCeremoniesPage", "Service – Religious Rituals & Ceremonies", "/services/religious-rituals-ceremonies", "page"],
  ["serviceTerahviBarsiPage", "Service – Terahvi (13-Day Ritual) & Barsi Services", "/services/terahvi-barsi", "page"],
  ["serviceBrahminBhojCateringPage", "Service – Brahmin Bhoj & Catering Service", "/services/brahmin-bhoj-catering", "page"],
  ["serviceFamilyAssistanceCoordinationPage", "Service – Family Assistance & Coordination Service", "/services/family-assistance-coordination", "page"],
  ["serviceInternationalRepatriationPage", "Service – International Repatriation Service", "/services/international-repatriation", "page"],
  ["serviceLiveStreamingMemorialPage", "Service – Live Streaming & Memorial Service", "/services/live-streaming-memorial", "page"],
  ["servicePindDaanPage", "Service – Pind Daan Service", "/services/pind-daan", "page"],
  ["serviceShradhPage", "Service – Shradh Service", "/services/shradh", "page"],
  ["serviceTarpanPage", "Service – Tarpan Service", "/services/tarpan", "page"],
  ["serviceMokshaSankalpSewaPage", "Service – Moksha Sankalp Sewa – Complete Funeral & 13-Day Ritual Support", "/services/moksha-sankalp-sewa", "page"],
  ["serviceSammanSewaPage", "Service – Samman Sewa – Essential Funeral Service", "/services/samman-sewa", "page"],
  ["serviceShraddhaSewaPage", "Service – Shraddha Sewa – Enhanced Funeral Service", "/services/shraddha-sewa", "page"],
  ["serviceTravelAndAccommodationPage", "Service – Travel & Accommodation", "/services/travel-and-accommodation", "page"],
  // blog DETAIL page (/blog/<slug>): one page holding every article; each article is an item with its own Slug. The Blog listing page is separate and untouched.
  ["blogDetailPage", "Blog Detail", "/blog/what-to-consider-before-planning-ahead", "page"],
] as const;

/** Pages & CMS config key → backend page key (lib/sitePagesApi) for every page except Home */
const SITE_PAGE_KEYS: Record<string, SitePageKey> = Object.fromEntries(
  pageDefinitions.filter(([, , , type]) => type === "page").map(([configKey]) => [configKey, configKey.replace(/Page$/, "")]),
);

export function sitePageKeyFor(configKey?: string): SitePageKey | undefined {
  return configKey ? SITE_PAGE_KEYS[configKey] : undefined;
}

function seoScore(config: SettingsPageConfig): number {
  const seo = config.seo ?? {};
  const checks = [
    Boolean(seo.metaTitle?.trim()),
    Boolean(seo.metaDescription?.trim()),
    Boolean(seo.h1Tag?.trim()),
    Boolean(seo.schemaMarkup?.trim()),
    seo.robotsIndex !== false,
    Boolean(config.sections?.length),
    Boolean(config.sections?.some((section) => section.enabled !== false)),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function cmsPagesFromSettings(settings: Record<string, unknown>): CmsPage[] {
  return buildCmsPages(settings);
}

function buildCmsPages(settings: Record<string, unknown>): CmsPage[] {
  const globalUpdatedAt = typeof settings.updatedAt === "string" ? new Date(settings.updatedAt) : new Date();
  const globalCreatedAt = typeof settings.createdAt === "string" ? new Date(settings.createdAt) : globalUpdatedAt;

  return pageDefinitions.map(([key, title, slug, type], index) => {
    const config = (settings[key] as SettingsPageConfig | undefined) ?? {};
    const score = seoScore(config);
    const status: PageStatus = config.status
      ? config.status
      : (config.sections && config.sections.length > 0
        ? (config.sections.some((section) => section.enabled !== false) ? "Published" : "Draft")
        : "Published");

    const publishedDateStr = config.publishedAt || globalCreatedAt.toISOString();
    const updatedDateStr = config.lastUpdated || (config.publishedAt ? config.publishedAt : globalUpdatedAt.toISOString());
    const authorName = config.updatedBy || "Admin User";

    return {
      id: index + 1,
      configKey: key,
      title,
      slug,
      author: authorName,
      status,
      visibility: config.visibility || "Public",
      publishedAt: publishedDateStr,
      lastUpdated: updatedDateStr,
      seoScore: score,
      rating: score >= 90 ? "Excellent" : score >= 75 ? "Good" : "Needs Work",
      updated: formatPublishDate(updatedDateStr),
      updatedBy: authorName,
      type,
      seo: config.seo,
    };
  });
}

export function getCmsPageDefinition(id: number) {
  const definition = pageDefinitions[id - 1];
  if (!definition) return null;
  const [configKey, title, slug, type] = definition;
  return { configKey, title, slug, type };
}

export const cmsPages: CmsPage[] = cmsPagesFromSettings({});

/** True when a /pages/<routeKey> URL points at the Home page — website "/home" (edited by the Home 2 editor) */
export function isHome2PageRoute(routeKey?: string): boolean {
  if (!routeKey) return false;
  const key = decodeURIComponent(routeKey).toLowerCase().trim();
  const home2 = cmsPages.find((p) => p.configKey === "home2Page");
  return ["home", "homepage", "home-2", "home2", "home2page"].includes(key) || (!!home2 && key === String(home2.id));
}

/**
 * The page a /pages/<routeKey> URL means, matched exactly (id, alias, title key, config key
 * or slug) — unlike findCmsPageByRouteKey, never by a partial match.
 */
export function findCmsPageExact(routeKey?: string): CmsPage | undefined {
  if (!routeKey) return undefined;
  const key = decodeURIComponent(routeKey).toLowerCase().trim();
  const alias = routeAliases[key];
  return cmsPages.find(
    (p) =>
      String(p.id) === key ||
      (alias && p.configKey === alias) ||
      getCmsPageRouteKey(p) === key ||
      p.configKey?.toLowerCase() === key ||
      p.slug.replace(/^\//, "").toLowerCase() === key ||
      p.slug.replace(/^\//, "").toLowerCase().replace(/\//g, "-") === key,
  );
}
