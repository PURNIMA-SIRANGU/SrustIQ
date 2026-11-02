// src/data/products.ts

import type { Product } from "@/types/product";

export const products: Product[] = [
  {
    slug: "pari",
    name: "pArI",
    tagline: "AI Student Personal Assistant",
    category: "AI Learning",
    status: "live",
    shortDescription:
      "An AI-powered assistant that helps students learn, organize, and stay productive.",
    problem:
      "Students need personalized study support, better organization, and practical productivity tools.",
    audience: ["Students", "Learners", "Educators"],
    highlights: [
      "AI-powered learning assistance",
      "Study and productivity support",
      "Speech-enabled interactions",
    ],
    cta: {
      label: "Try pArI",
      type: "external",
      url: "https://your-pari-url.example.com",
    },
    visual: {
      cardImage: "/images/products/pari/card.svg",
      coverImage: "/images/products/pari/cover.webp",
      accent: "#8B7CFF",
      orbitRadius: 120,
      orbitDuration: 36,
    },
    featured: true,
    order: 1,
    seo: {
      title: "pArI — AI Student Personal Assistant | SrustIQ",
      description:
        "pArI is a SrustIQ creation that helps students learn, organize, and become more productive with AI-powered assistance.",
    },
  },

  {
    slug: "nayank",
    name: "NAYANK",
    tagline: "Investigation Intelligence Platform",
    category: "Investigation Intelligence",
    status: "live",
    shortDescription:
      "An AI-supported platform for structured investigation workflows and evidence management.",
    problem:
      "Investigations require organized evidence, clear workflows, and intelligent decision support.",
    audience: ["Investigators", "Institutions", "Professional teams"],
    highlights: [
      "Investigation workflow support",
      "Evidence management",
      "AI-assisted intelligence",
    ],
    cta: {
      label: "Explore NAYANK",
      type: "external",
      url: "https://your-nayank-url.example.com",
    },
    visual: {
      cardImage: "/images/products/nayank/card.svg",
      coverImage: "/images/products/nayank/cover.webp",
      accent: "#5AC8FA",
      orbitRadius: 160,
      orbitDuration: 44,
    },
    featured: true,
    order: 2,
    seo: {
      title: "NAYANK — Investigation Intelligence Platform | SrustIQ",
      description:
        "NAYANK is a SrustIQ creation that supports investigation workflows, evidence management, and intelligent decision-making.",
    },
  },

  {
    slug: "sakhii",
    name: "SAKHII",
    tagline: "Student-led Commerce",
    category: "Commerce",
    status: "live",
    shortDescription:
      "A student-led shopping experience for stationery, gifting, and personalized products.",
    problem:
      "Students and local customers need accessible, personalized, community-led commerce.",
    audience: ["Students", "Young shoppers", "Local customers"],
    highlights: [
      "Stationery and gifting",
      "Personalized shopping",
      "Community-led commerce",
    ],
    cta: {
      label: "Order through SAKHII",
      type: "external",
      url: "https://your-sakhii-tally-form.example.com",
      description:
        "Currently accepting orders through our official order form.",
    },
    visual: {
      cardImage: "/images/products/sakhii/card.svg",
      coverImage: "/images/products/sakhii/cover.webp",
      accent: "#F5C86B",
      orbitRadius: 200,
      orbitDuration: 52,
    },
    featured: true,
    order: 3,
    seo: {
      title: "SAKHII — Student-led Commerce | SrustIQ",
      description:
        "SAKHII is a SrustIQ creation offering stationery, gifting, and personalized shopping experiences.",
    },
  },

  {
    slug: "srustiki-moolam",
    name: "Srustiki Moolam",
    tagline: "Women’s Empowerment & Skills",
    category: "Empowerment",
    status: "early-stage",
    shortDescription:
      "A future platform for women-focused training, skill development, and opportunity.",
    problem:
      "Women need accessible pathways to skills, confidence, and opportunity.",
    audience: ["Women", "Learners", "Community organizations"],
    highlights: [
      "Skill development",
      "Training and mentorship",
      "Opportunity discovery",
    ],
    cta: {
      label: "Follow the journey",
      type: "contact",
    },
    visual: {
      cardImage: "/images/products/srustiki-moolam/card.svg",
      accent: "#F08FB1",
      orbitRadius: 240,
      orbitDuration: 60,
    },
    featured: false,
    order: 4,
    seo: {
      title: "Srustiki Moolam — Women’s Empowerment | SrustIQ",
      description:
        "Srustiki Moolam is an early-stage SrustIQ initiative focused on women’s training, skills, and opportunity.",
    },
  },

  {
    slug: "pari-shuddhi",
    name: "pArI Shuddhi",
    tagline: "Local Milk Delivery",
    category: "Local Services",
    status: "early-stage",
    shortDescription:
      "A local milk-delivery service connecting households with reliable daily delivery.",
    problem:
      "Households need dependable, convenient access to daily milk delivery.",
    audience: ["Households", "Local dairy partners"],
    highlights: [
      "Reliable local delivery",
      "Household convenience",
      "Community-focused service",
    ],
    cta: {
      label: "Request early access",
      type: "contact",
    },
    visual: {
      cardImage: "/images/products/pari-shuddhi/card.svg",
      accent: "#7DD3FC",
      orbitRadius: 280,
      orbitDuration: 68,
    },
    featured: false,
    order: 5,
    seo: {
      title: "pArI Shuddhi — Local Milk Delivery | SrustIQ",
      description:
        "pArI Shuddhi is an early-stage SrustIQ service connecting households with reliable local milk delivery.",
    },
  },

  {
    slug: "sanchari",
    name: "Sanchari",
    tagline: "Travel Discovery & Local Experiences",
    category: "Travel & Discovery",
    status: "concept",
    shortDescription:
      "A future travel guide for destinations, local food, experiences, and entertainment.",
    problem:
      "Travelers need trustworthy, local, experience-led discovery.",
    audience: ["Travelers", "Local explorers", "Tourism businesses"],
    highlights: [
      "Destination discovery",
      "Local food and experiences",
      "Travel inspiration",
    ],
    cta: {
      label: "Be first to explore",
      type: "coming-soon",
    },
    visual: {
      cardImage: "/images/products/sanchari/card.svg",
      accent: "#5EEAD4",
      orbitRadius: 320,
      orbitDuration: 76,
    },
    featured: false,
    order: 6,
    seo: {
      title: "Sanchari — Travel Discovery | SrustIQ",
      description:
        "Sanchari is a conceptual SrustIQ platform for travel discovery, local experiences, food, and entertainment.",
    },
  },

  {
    slug: "pari-crm-pos",
    name: "pArI CRM & POS",
    tagline: "Retail Business Intelligence",
    category: "Business Operations",
    status: "in-development",
    shortDescription:
      "A CRM and POS platform for retail billing, inventory, customers, and analytics.",
    problem:
      "Retail businesses need simpler operations, customer management, and business insight.",
    audience: ["Retailers", "Store owners", "Business teams"],
    highlights: [
      "Billing and POS",
      "Inventory management",
      "CRM and analytics",
    ],
    cta: {
      label: "Request a demo",
      type: "contact",
    },
    visual: {
      cardImage: "/images/products/pari-crm-pos/card.svg",
      accent: "#818CF8",
      orbitRadius: 360,
      orbitDuration: 84,
    },
    featured: false,
    order: 7,
    seo: {
      title: "pArI CRM & POS — Retail Business Intelligence | SrustIQ",
      description:
        "pArI CRM & POS is a SrustIQ platform under development for retail billing, inventory, CRM, and analytics.",
    },
  },

  {
    slug: "real-estate-intelligence",
    name: "Real Estate Intelligence",
    tagline: "Property Discovery & Insights",
    category: "Real Estate",
    status: "concept",
    shortDescription:
      "A map-integrated platform for discovering and exploring properties.",
    problem:
      "Property discovery needs clearer location context and intelligent exploration.",
    audience: ["Property seekers", "Agents", "Developers"],
    highlights: [
      "Map-based discovery",
      "Property exploration",
      "Location intelligence",
    ],
    cta: {
      label: "Get updates",
      type: "coming-soon",
    },
    visual: {
      cardImage: "/images/products/real-estate-intelligence/card.svg",
      accent: "#94A3B8",
      orbitRadius: 400,
      orbitDuration: 92,
    },
    featured: false,
    order: 8,
    seo: {
      title: "Real Estate Intelligence — Property Discovery | SrustIQ",
      description:
        "Real Estate Intelligence is a planned SrustIQ platform for map-integrated property discovery and exploration.",
    },
  },

  {
    slug: "visionai",
    name: "VisionAI",
    tagline: "Intelligent CCTV Management",
    category: "AI Security",
    status: "concept",
    shortDescription:
      "An AI-powered CCTV management solution for intelligent video monitoring.",
    problem:
      "Security monitoring needs smarter detection, alerts, and video intelligence.",
    audience: ["Businesses", "Institutions", "Security teams"],
    highlights: [
      "Computer vision",
      "Intelligent monitoring",
      "Security intelligence",
    ],
    cta: {
      label: "Talk to us",
      type: "contact",
    },
    visual: {
      cardImage: "/images/products/visionai/card.svg",
      accent: "#A78BFA",
      orbitRadius: 440,
      orbitDuration: 100,
    },
    featured: false,
    order: 9,
    seo: {
      title: "VisionAI — Intelligent CCTV Management | SrustIQ",
      description:
        "VisionAI is a conceptual SrustIQ platform for AI-powered CCTV management and computer-vision security.",
    },
  },
];