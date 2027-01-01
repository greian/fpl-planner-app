import { useQuery } from '@tanstack/react-query';
import { madeFor, useSettings } from './settings';

/** The next gameweek, from the server's /meta. */
export function useMeta() {
  const { settings, api } = useSettings();
  return useQuery({ queryKey: ['meta', settings.apiUrl], queryFn: api.meta });
}

/** The user's squad as FPL has it, with the transfers made since the deadline applied. */
export function useEntry() {
  const { settings, api } = useSettings();
  const meta = useMeta();
  const made = madeFor(settings.prefs, meta.data?.nextEvent?.id).map((t) => ({ out: t.out.id, in: t.in.id }));
  const entryId = settings.entryId;
  const query = useQuery({
    queryKey: ['entry', settings.apiUrl, entryId, made],
    queryFn: () => api.entry(entryId!, made),
    enabled: !!entryId && !meta.isPending,
  });
  /** Pull-to-refresh: reads the team from FPL again, past the server's cache. */
  const reload = async () => {
    await meta.refetch();
    await api.entry(entryId!, made, true).catch(() => {});
    return query.refetch();
  };
  return { ...query, made, reload };
}
