
// lib/kv.ts
/**
 * Wrapper around @vercel/kv with an in-memory fallback for local dev.
 */
let usingFallback = false;
let kvClient: any = null;

try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { kv } = require("@vercel/kv");
  kvClient = kv;
} catch (e) {
  usingFallback = true;
  const store: Record<string, any> = {};
  kvClient = {
    get: async (k: string) => store[k] ?? null,
    set: async (k: string, v: any) => { store[k] = v; return true; },
    del: async (k: string) => { delete store[k]; return true; },
    incr: async (k: string) => {
      const cur = store[k] ?? 0;
      const next = Number(cur) + 1;
      store[k] = next;
      return next;
    }
  };
  console.warn("Using in-memory KV fallback. Use Vercel KV in production for persistence.");
}

export const kv = kvClient;
export const __usingFallback = usingFallback;