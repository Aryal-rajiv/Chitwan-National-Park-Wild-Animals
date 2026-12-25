import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// Runs the functions in /api during "npm run dev", so no Vercel login is needed locally.
function localApi() {
  const routes = { "/api/sightings": "/api/sightings.js", "/api/admin/reports": "/api/admin/reports.js" };
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, "http://localhost");
        const file = routes[url.pathname];
        if (!file) return next();
        try {
          let body = "";
          for await (const chunk of req) body += chunk;
          req.query = Object.fromEntries(url.searchParams);
          req.body = body;
          res.status = (code) => { res.statusCode = code; return res; };
          res.json = (data) => {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(data));
          };
          const { default: handler } = await server.ssrLoadModule(file);
          await handler(req, res);
        } catch (error) {
          next(error);
        }
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));
  return { plugins: [react(), localApi()] };
});
