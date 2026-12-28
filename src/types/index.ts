export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  longDescription?: string | null;
  problem?: string | null;
  solution?: string | null;
  systemDesign?: string | null;
  image?: string | null;
  techStack: string;
  githubLink?: string | null;
  liveLink?: string | null;
  featured: boolean;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  duration: string;
  location?: string | null;
  description: string;
  skills: string;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Skill {
  id: string;
  category: string;
  name: string;
  icon?: string | null;
  order: number;
  createdAt: Date | string;
}

export interface SiteConfig {
  id: string;
  heroName: string;
  heroTitle: string;
  heroRoles: string;
  heroTagline: string;
  heroAvailable: boolean;
  profileImage?: string | null;
  aboutBio: string;
  aboutBio2?: string | null;
  aboutBio3?: string | null;
  email: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  twitterUrl: string;
  resumeUrl?: string | null;
  calendarUrl?: string | null;
  availableFrom?: string | null;
  responseTime?: string;
  statsJson: string;
  updatedAt: Date | string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string | null;
  tags: string;
  published: boolean;
  publishedAt?: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear?: string | null;
  current: boolean;
  description?: string | null;
  logo?: string | null;
  grade?: string | null;
  activities?: string | null;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface AdminUser {
  id: string;
  email: string;
  name?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface StoreProduct {
  id: string;
  title: string;
  slug: string;
  description: string;
  longDescription?: string | null;
  priceCents: number;
  currency: string;
  image?: string | null;
  downloadUrl?: string | null;
  checkoutUrl?: string | null;
  unityVersion?: string | null;
  tags: string;
  published: boolean;
  featured: boolean;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}
