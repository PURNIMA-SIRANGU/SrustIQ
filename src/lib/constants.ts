export const BRAND = {
  NAME: "SrustIQ",
  TAGLINE: "One Universe. Infinite Intelligence.",
  DOMAIN: "srustiq.com",
} as const;

export const PRODUCT_STATUS_LABELS = {
  live: "Live",
  "in-development": "In Development",
  "early-stage": "Early Stage",
  concept: "Concept",
} as const;

export const PRODUCT_STATUS_STYLES = {
  live: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "in-development": "bg-aurora-blue/10 text-aurora-blue border-aurora-blue/20",
  "early-stage": "bg-srustiq-violet/10 text-srustiq-violet border-srustiq-violet/20",
  concept: "bg-human-gold/10 text-human-gold border-human-gold/20",
} as const;