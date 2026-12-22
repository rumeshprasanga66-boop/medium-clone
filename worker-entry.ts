const nativeSetInterval = globalThis.setInterval;
globalThis.setInterval = ((...args: Parameters<typeof setInterval>) => {
  try {
    return nativeSetInterval(...args);
  } catch {
    return 0 as unknown as ReturnType<typeof setInterval>;
  }
}) as typeof setInterval;

const handler = (await import("vinext/server/fetch-handler")).default;

export default {
  fetch(request: Request, env: unknown, ctx: unknown) {
    return (handler as { fetch: (r: Request, e: unknown, c: unknown) => Promise<Response> }).fetch(request, env, ctx);
  },
};
