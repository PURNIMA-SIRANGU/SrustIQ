// src/lib/products.ts

import { products } from "@/data/products";
import type { Product, ProductStatus } from "@/types/product";

export function getAllProducts(): Product[] {
  return [...products].sort((a, b) => a.order - b.order);
}

export function getFeaturedProducts(): Product[] {
  return getAllProducts().filter((product) => product.featured);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductSlugs(): string[] {
  return products.map((product) => product.slug);
}

export function getProductsByStatus(status: ProductStatus): Product[] {
  return getAllProducts().filter((product) => product.status === status);
}