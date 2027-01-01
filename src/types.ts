export type BlockType = 'project' | 'text_section' | 'service';
export type BlockCategory = 'Graphic Design' | 'Custom Prints' | '3D Modeling' | 'Other';

export interface SiteConfig {
  brandName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  email: string;
  instagramUrl: string;
  facebookUrl: string;
  whatsappNumber: string;
  maintenanceMode?: boolean;
}

export interface ContentBlock {
  id: string;
  type: BlockType;
  visible: boolean;
  featured: boolean;
  title: string;
  category: BlockCategory;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  tags: string[];
  externalLink: string;
  date: string;
}

export interface PortfolioData {
  siteConfig: SiteConfig;
  blocks: ContentBlock[];
}
