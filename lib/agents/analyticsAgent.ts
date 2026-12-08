export type PostMetrics = {
  impressions: number;
  engagement: number;
};

/**
 * Stub metrics for the worker until a Zernio (or other) analytics feed is wired.
 */
export async function analyticsAgent(
  _postId: string,
  _externalPublishId?: string | null,
): Promise<PostMetrics> {
  return {
    impressions: Math.round(Math.random() * 1000),
    engagement: Math.random(),
  };
}
