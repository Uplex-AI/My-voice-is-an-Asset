import { getCloudflareContext } from "@opennextjs/cloudflare";

function trimmed(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const next = value.trim();
  return next.length > 0 ? next : undefined;
}

/**
 * Read a runtime secret from Next.js env files or the Cloudflare Worker env.
 * Missing bindings and static generation both resolve to undefined.
 */
export function readRuntimeEnv(name: string): string | undefined {
  const fromProcess = trimmed(process.env[name]);
  if (fromProcess) return fromProcess;

  // Static generation has no Worker binding. Skip the lookup so missing
  // secrets fall through to preview data instead of failing the build.
  if (process.env.NEXT_PHASE === "phase-production-build") return undefined;

  try {
    const { env } = getCloudflareContext();
    return trimmed((env as unknown as Record<string, unknown>)[name]);
  } catch {
    return undefined;
  }
}
