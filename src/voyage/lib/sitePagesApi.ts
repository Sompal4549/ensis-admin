import { api } from "./api";
import type { CmsRecord } from "./cmsJson";
import type { Home2Publish, Home2Seo } from "./home2Api";

/**
 * Every website page except Home (About Us, Our Services, International, Pre-Booking, Service
 * Areas, Resources, Contact Us) plus the site-wide header / footer details, edited in Pages & CMS.
 *
 * Real backend: GET/PUT /api/cms/pages/:page and /api/cms/pages/:page/sections/:section. "/cms/" is
 * already in lib/api.ts's isRealBackendPath allowlist, so failures throw real errors instead of
 * falling back to mock data. The backend also sends each page's section list (names, fields,
 * dropdown values, list labels), so the editor needs no per-page configuration here.
 */

// "aboutUs", "services", "international", "preBooking", "serviceAreas", "resources", "contactUs", "siteLayout",
// and one per service page: "service" + the page's slug in CamelCase (e.g. /services/pind-daan → "servicePindDaan")
export type SitePageKey = string;

export interface SiteFieldMeta {
  key: string;
  /** Most characters the backend accepts for this field */
  max?: number;
  options?: string[];
  required?: boolean;
  /** Edited with the rich text editor; the value is HTML (bold, italic, underline, links, line breaks) */
  rich?: boolean;
}

export interface SiteSectionMeta {
  key: string;
  name: string;
  fields: SiteFieldMeta[];
  items: {
    label: string;
    addLabel: string;
    /** false = one item per slot in the design: items can be edited, not added */
    canAdd: boolean;
    max: number;
    /** Fewest items allowed (0 = none required) */
    min?: number;
    fields: SiteFieldMeta[];
  } | null;
}

export interface SitePage {
  _id: string;
  key: SitePageKey;
  sections: Record<string, CmsRecord>;
  seo: Home2Seo;
  publish: Home2Publish;
  updatedAt: string;
  definition: { key: SitePageKey; title: string; path: string; sections: SiteSectionMeta[] };
}

/** One Pages & CMS row */
export interface SitePageSummary {
  key: SitePageKey;
  title: string;
  path: string;
  seo: Home2Seo;
  publish: Home2Publish | null;
  updatedAt: string | null;
  sectionCount: number;
  activeSectionCount: number;
}

export const sitePagesApi = {
  list: async (): Promise<SitePageSummary[]> => api.get<SitePageSummary[]>("/cms/pages"),
  getPage: async (page: SitePageKey): Promise<SitePage> => api.get<SitePage>(`/cms/pages/${page}`),
  getDefaults: async (page: SitePageKey): Promise<{ sections: Record<string, CmsRecord>; seo: Home2Seo }> =>
    api.get<{ sections: Record<string, CmsRecord>; seo: Home2Seo }>(`/cms/pages/${page}/defaults`),
  updateSection: async (page: SitePageKey, section: string, data: CmsRecord): Promise<CmsRecord> =>
    api.put<CmsRecord>(`/cms/pages/${page}/sections/${section}`, data),
  updateSeo: async (page: SitePageKey, data: Partial<Home2Seo>): Promise<Home2Seo> =>
    api.put<Home2Seo>(`/cms/pages/${page}/seo`, data),
  updatePublish: async (page: SitePageKey, data: Partial<Home2Publish>): Promise<Home2Publish> =>
    api.put<Home2Publish>(`/cms/pages/${page}/publish`, data),
};
