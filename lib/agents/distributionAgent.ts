import { existsSync, readFileSync } from "node:fs";

import axios from "axios";

/** Prefer file to avoid `.env` line-wrapping truncating long keys. */
function resolveZernioApiKey(): string | undefined {
  const filePath = process.env.ZERNIO_API_KEY_FILE?.trim();
  if (filePath) {
    if (!existsSync(filePath)) {
      console.warn(`[distribution] ZERNIO_API_KEY_FILE not found: ${filePath}`);
    } else {
      try {
        const raw = readFileSync(filePath, "utf8").trim();
        if (raw) return raw;
      } catch (e) {
        console.warn("[distribution] ZERNIO_API_KEY_FILE read failed:", e);
      }
    }
  }
  return process.env.ZERNIO_API_KEY?.trim() || undefined;
}

export type DistributionResult = {
  /** Zernio post `_id` (stored in `GeneratedPost.ayrsharePostId` for historical reasons). */
  ayrsharePostId?: string;
  skipped?: boolean;
};

function extractZernioPostId(data: Record<string, unknown>): string | undefined {
  const post = data.post as Record<string, unknown> | undefined;
  const fromPost = post?._id ?? post?.id;
  if (typeof fromPost === "string") return fromPost;
  if (typeof data._id === "string") return data._id;
  if (typeof data.id === "string") return data.id;
  return undefined;
}

async function distributeZernio(post: string): Promise<DistributionResult> {
  const key = resolveZernioApiKey();
  if (!key) {
    throw new Error("Zernio API key missing (ZERNIO_API_KEY or ZERNIO_API_KEY_FILE)");
  }
  const base =
    process.env.ZERNIO_API_BASE?.trim() || "https://zernio.com/api/v1";
  const profileId = process.env.ZERNIO_PROFILE_ID?.trim();
  const targetsJson = process.env.ZERNIO_TARGETS_JSON?.trim();

  let payload: Record<string, unknown>;

  if (targetsJson) {
    let platforms: unknown;
    try {
      platforms = JSON.parse(targetsJson) as unknown;
    } catch {
      throw new Error("ZERNIO_TARGETS_JSON must be valid JSON");
    }
    if (!Array.isArray(platforms) || platforms.length === 0) {
      throw new Error(
        "ZERNIO_TARGETS_JSON must be a non-empty array of { platform, accountId }",
      );
    }
    payload = {
      content: post,
      platforms,
      publishNow: true,
    };
  } else if (profileId) {
    payload = {
      content: post,
      queuedFromProfile: profileId,
      publishNow: true,
    };
  } else {
    console.warn(
      "[distribution] ZERNIO_API_KEY set but need ZERNIO_PROFILE_ID or ZERNIO_TARGETS_JSON; skipping.",
    );
    return { skipped: true };
  }

  const res = await axios.post<Record<string, unknown>>(
    `${base.replace(/\/$/, "")}/posts`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      validateStatus: () => true,
    },
  );

  if (res.status < 200 || res.status >= 300) {
    throw new Error(
      `Zernio error ${res.status}: ${JSON.stringify(res.data).slice(0, 800)}`,
    );
  }

  const id = extractZernioPostId(res.data ?? {});
  return { ayrsharePostId: id };
}

export async function distributionAgent(
  post: string,
): Promise<DistributionResult> {
  console.log("[distribution] posting:", post.slice(0, 120));

  const zernioKey = resolveZernioApiKey();
  if (zernioKey) {
    console.log("[distribution] using Zernio");
    return distributeZernio(post);
  }

  console.warn(
    "[distribution] No Zernio key (set ZERNIO_API_KEY or ZERNIO_API_KEY_FILE); skipping live publish (dev mode).",
  );
  return { skipped: true };
}
