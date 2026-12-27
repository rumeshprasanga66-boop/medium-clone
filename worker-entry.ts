const nativeSetInterval = globalThis.setInterval;
globalThis.setInterval = ((...args: Parameters<typeof setInterval>) => {
  try {
    return nativeSetInterval(...args);
  } catch {
    return 0 as unknown as ReturnType<typeof setInterval>;
  }
}) as typeof setInterval;

// Firebase's compat initializer throws during startup profiling (no projectId in the
// validation environment); defer app imports until an actual request arrives.
let cachedHandler: { fetch: (r: Request, e: unknown, c: unknown) => Promise<Response> } | null = null;

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    if (!cachedHandler) {
      const mod = await import("vinext/server/fetch-handler");
      cachedHandler = mod.default as { fetch: (r: Request, e: unknown, c: unknown) => Promise<Response> };
    }
    return cachedHandler.fetch(request, env, ctx);
  },
};
