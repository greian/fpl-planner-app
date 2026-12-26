import type { Entry, Meta, Plan, PlanRequest, PlayerRow, Team } from './types';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

/** Swedish text for the errors the server returns. */
function explain(status: number, body: { error?: string; message?: string } | null): string {
  if (status === 404) return 'Hittade inget FPL-lag med det ID:t.';
  if (status === 503) return 'Servern har ingen data än. Försök igen om en stund.';
  if (status === 502) return 'FPL svarar inte just nu. Försök igen om en stund.';
  if (status === 422) return 'Det finns ingen plan som uppfyller dina val. Prova att ta bort några låsningar eller laggränser.';
  if (status === 400) return 'Servern förstod inte inställningarna.';
  return body?.message ?? `Något gick fel (${status}).`;
}

export function createApi(baseUrl: string) {
  const base = baseUrl.replace(/\/$/, '');
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    let res: Response;
    try {
      res = await fetch(`${base}${path}`, {
        ...init,
        headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
      });
    } catch {
      throw new ApiError(`Kunde inte nå servern på ${base}. Kontrollera adressen under Inställningar.`, 0);
    }
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new ApiError(explain(res.status, body), res.status);
    return body as T;
  }
  return {
    meta: () => request<Meta>('/meta'),
    teams: () => request<Team[]>('/teams'),
    players: (q: { position?: string; maxPrice?: number; q?: string; ids?: number[]; horizon?: number; limit?: number }) => {
      const params = new URLSearchParams();
      if (q.position) params.set('position', q.position);
      if (q.maxPrice) params.set('maxPrice', String(q.maxPrice));
      if (q.q) params.set('q', q.q);
      if (q.ids?.length) params.set('ids', q.ids.join(','));
      params.set('horizon', String(q.horizon ?? 6));
      params.set('limit', String(q.limit ?? 50));
      return request<PlayerRow[]>(`/players?${params}`);
    },
    entry: (id: number) => request<Entry>(`/entries/${id}`),
    plan: (body: PlanRequest) => request<Plan>('/plan', { method: 'POST', body: JSON.stringify(body) }),
  };
}

export type Api = ReturnType<typeof createApi>;
