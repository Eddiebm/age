/**
 * Manual “sync” from an external analytics API. Reserved for a future Zernio metrics
 * integration; Ayrshare-backed sync was removed.
 */
export async function syncWorkspaceMetrics(_workspaceId: string): Promise<{
  updated: number;
}> {
  return { updated: 0 };
}
