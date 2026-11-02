export interface NavItem {
  title: string;
  href: string;
  external?: boolean;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  url: string;
  contactEmail: string;
  socialLinks?: {
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
  navigation: NavItem[];
}