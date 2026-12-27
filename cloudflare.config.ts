import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "medium-clone",
    entrypoint: "./worker-entry",
    compatibilityDate: "2026-12-22",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      VINEXT_KV_CACHE: bindings.kv({ id: "d953821cb70a4cc7ab9a90e691fbbb71" }),
    },
  }),
});
