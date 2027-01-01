import { DEFAULT_CONTENT } from '../data/defaultContent';
import { PortfolioData } from '../types';

export const DRAFT_STORAGE_KEY = 'designify_portfolio_draft_v1';

export function isValidPortfolioData(obj: unknown): obj is PortfolioData {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as PortfolioData;
  return (
    Boolean(candidate.siteConfig) &&
    typeof candidate.siteConfig.brandName === 'string' &&
    Array.isArray(candidate.blocks)
  );
}

export function getLocalDraft(): PortfolioData | null {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isValidPortfolioData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLocalDraft(data: PortfolioData): void {
  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
}

export function clearLocalDraft(): void {
  localStorage.removeItem(DRAFT_STORAGE_KEY);
}

export async function fetchLiveContent(): Promise<PortfolioData> {
  try {
    const res = await fetch(`./content.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to load content.json');
    const json = await res.json();
    if (isValidPortfolioData(json)) return json;
  } catch {
    // Fallback cleanly to built-in default content
  }
  return DEFAULT_CONTENT;
}

export async function loadPortfolioContent(): Promise<{ data: PortfolioData; isDraft: boolean }> {
  const draft = getLocalDraft();
  if (draft) {
    return { data: draft, isDraft: true };
  }
  const live = await fetchLiveContent();
  return { data: live, isDraft: false };
}