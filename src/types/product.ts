// src/types/product.ts

export type ProductStatus =
  | "live"
  | "in-development"
  | "early-stage"
  | "concept";

export type ProductCategory =
  | "AI Learning"
  | "Investigation Intelligence"
  | "Commerce"
  | "Empowerment"
  | "Local Services"
  | "Travel & Discovery"
  | "Business Operations"
  | "Real Estate"
  | "AI Security";

export type ProductCtaType =
  | "external"
  | "internal"
  | "contact"
  | "coming-soon";

export interface ProductCta {
  label: string;
  type: ProductCtaType;
  url?: string;
  description?: string;
}

export interface ProductVisual {
  cardImage: string;
  coverImage?: string;
  accent: string;
  orbitRadius: number;
  orbitDuration: number;
}

export interface Product {
  slug: string;
  name: string;
  tagline: string;
  category: ProductCategory;
  status: ProductStatus;
  shortDescription: string;
  problem: string;
  audience: string[];
  highlights: string[];
  cta: ProductCta;
  visual: ProductVisual;
  featured: boolean;
  order: number;
  seo: {
    title: string;
    description: string;
  };
}