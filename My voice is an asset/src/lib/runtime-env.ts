const CLOUDFLARE_CONTEXT = Symbol.for("__cloudflare-context__");

type CloudflareRequestContext = {
  env?: Record<string, unknown>;
};

function nonempty(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readCloudflareBinding(name: string): string | undefined {
  try {
    const context = (globalThis as Record<symbol, CloudflareRequestContext | undefined>)[CLOUDFLARE_CONTEXT];
    return nonempty(context?.env?.[name]);
  } catch (error) {
    console.error(`Could not read ${name} from the Cloudflare request context.`, error);
    return undefined;
  }
}

/**
 * Read a server secret at request time.
 * Next.js env files populate `process.env`. OpenNext also copies Worker secrets there,
 * and the request context covers a secret before that copy runs.
 */
export function readRuntimeEnv(name: string): string | undefined {
  return nonempty(process.env[name]) ?? readCloudflareBinding(name);
}
