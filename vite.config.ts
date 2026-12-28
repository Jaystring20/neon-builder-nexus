import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

const LIVE_SITE = "https://www.digitalcreativeshubltd.com";

// Settings live in Vercel (or a local .env), never in the repository. Stop the
// build when one is missing, so a site that cannot work is never deployed.
const REQUIRED_SETTINGS = [
  "VITE_SUPABASE_URL",
  "VITE_SUPABASE_PUBLISHABLE_KEY",
];

const requireSettings = (): Plugin => ({
  name: "require-settings",
  apply: "build",
  configResolved(config) {
    const missing = REQUIRED_SETTINGS.filter((name) => !config.env[name]);
    if (missing.length > 0) {
      throw new Error(`Missing settings: ${missing.join(", ")}. See .env.example.`);
    }
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
    // The preview can't run the Vercel /api functions, so forward them to the
    // live site: the preview shows real data. Dev server only.
    proxy: {
      "/api": {
        target: LIVE_SITE,
        changeOrigin: true,
        secure: true,
        cookieDomainRewrite: "",
        headers: { Origin: LIVE_SITE, Referer: `${LIVE_SITE}/admin` },
      },
    },
  },
  plugins: [requireSettings(), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
