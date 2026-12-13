import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Local dev only: serve the Vercel functions in /api through Vite, so `npm run dev` runs the full booking flow.
 * (On Vercel, /api/*.ts are deployed as serverless functions.)
 */
function apiDev(): Plugin {
  return {
    name: "api-dev",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/")) return next();
        try {
          const path = req.url.split("?")[0].replace(/\/$/, "");
          const mod = await server.ssrLoadModule(`${path}.ts`);
          const handler = mod[req.method || "GET"];
          if (typeof handler !== "function") {
            res.statusCode = 405;
            return res.end();
          }
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const body = chunks.length ? Buffer.concat(chunks) : undefined;
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === "string") headers.set(k, v);
          const request = new Request(`http://localhost${req.url}`, { method: req.method, headers, body: body && req.method !== "GET" ? body : undefined });
          const response: Response = await handler(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (e) {
          server.ssrFixStacktrace(e as Error);
          next(e);
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const k of ["DATABASE_URL", "ADMIN_PASSWORD"]) if (env[k] && !process.env[k]) process.env[k] = env[k];
  return { plugins: [react(), tailwindcss(), apiDev()] };
});
