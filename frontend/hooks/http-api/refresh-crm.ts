import type { QueryClient } from "@tanstack/react-query";

// One pass over the cache. Refresh mounted queries before closing the form,
// and mark inactive pages stale for their next visit.
export function refreshCrm(client: QueryClient, ...resources: string[]) {
  return client.invalidateQueries({
    predicate: ({ queryKey: [key] }) =>
      typeof key === "string" && (resources.includes(key) || key.startsWith("dashboard-")),
  });
}
