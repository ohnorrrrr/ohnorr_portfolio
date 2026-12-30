import rawSiteConfig from './site_config.json';

export interface ExperienceEntry {
  role: string;
  company: string;
  period: string;
  focus: 'Product & Visual' | 'Product UI/UX' | 'Visual & Brand';
  summary: string;
}

export interface WorkflowStep {
  index: string;
  title: string;
  description: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
  external: boolean;
}

export const SITE_CONFIG = {
  name: rawSiteConfig.name,
  short_name: rawSiteConfig.short_name,
  title_default: rawSiteConfig.title_default,
  description: rawSiteConfig.description,
  hero: rawSiteConfig.hero,
  email: rawSiteConfig.email,
  coordinates: rawSiteConfig.coordinates,
  availability: rawSiteConfig.availability,
  quote: rawSiteConfig.quote,
  disciplines: rawSiteConfig.disciplines,
  links: rawSiteConfig.links,
  nav_links: rawSiteConfig.nav_links as NavLinkItem[],
} as const;

export const WORKFLOW_STEPS: WorkflowStep[] = rawSiteConfig.workflow_steps;

export const EXPERIENCE_TIMELINE: ExperienceEntry[] =
  rawSiteConfig.experience_timeline as ExperienceEntry[];
