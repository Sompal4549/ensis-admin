import { api } from "./api";
import { HOME2_SECTION_KEYS, type Home2SectionKey } from "./home2Defaults";

/**
 * Home = website "/home", edited in Pages & CMS → Home.
 *
 * Real backend: GET/PUT /api/cms/home2 and /api/cms/home2/sections/:section. "/cms/" is
 * already in lib/api.ts's isRealBackendPath allowlist, so failures throw real errors instead
 * of silently falling back to mock data; "/cms/home2" is also not matched by
 * lib/staticContent.ts's isStaticContentPath (that only intercepts "/website/...").
 */

export { HOME2_SECTION_KEYS, type Home2SectionKey };

export interface Home2Seo {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  schemaMarkup: string;
  canonicalTag: string;
  openGraphTags: string;
  h1Tag: string;
  breadcrumbName: string;
}

/** Publish box + Page Settings in the Pages & CMS editor */
export interface Home2Publish {
  status: "Published" | "Draft";
  visibility: "Public" | "Private";
  publishedAt: string;
  author: string;
  showInNavigation: boolean;
  menuOrder: number;
}

/** Each section: its own fields, an isActive switch and (for list sections) an items array */
export type Home2Section = Record<string, unknown> & { isActive?: boolean; items?: Array<Record<string, unknown>> };
export type Home2Sections = Record<Home2SectionKey, Home2Section>;

export interface Home2Page {
  _id: string;
  sections: Home2Sections;
  seo: Home2Seo;
  publish: Home2Publish;
  updatedAt: string;
}

export const home2Api = {
  getPage: async (): Promise<Home2Page> => api.get<Home2Page>("/cms/home2"),
  getDefaults: async (): Promise<{ sections: Home2Sections; seo: Home2Seo }> =>
    api.get<{ sections: Home2Sections; seo: Home2Seo }>("/cms/home2/defaults"),
  updateSection: async (section: Home2SectionKey, data: Home2Section): Promise<Home2Section> =>
    api.put<Home2Section>(`/cms/home2/sections/${section}`, data),
  updateSeo: async (data: Partial<Home2Seo>): Promise<Home2Seo> => api.put<Home2Seo>("/cms/home2/seo", data),
  updatePublish: async (data: Partial<Home2Publish>): Promise<Home2Publish> =>
    api.put<Home2Publish>("/cms/home2/publish", data),
};
