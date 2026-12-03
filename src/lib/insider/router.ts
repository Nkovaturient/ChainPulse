import type { Language } from '@/types';
import { classifyInsiderQuery, type InsiderRoute } from '@/lib/query-heuristic';

export type InsiderRouteDecision = InsiderRoute;

export function classifyInsiderIntent(query: string, clientLang?: Language): InsiderRouteDecision {
  return classifyInsiderQuery(query, clientLang);
}
