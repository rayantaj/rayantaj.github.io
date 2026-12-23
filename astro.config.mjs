import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

const site = (process.env.SITE_URL?.trim() || "https://rayantaj.github.io").replace(/\/$/, "");

export default defineConfig({
  site,
  // User site (username.github.io) is served from the domain root.
  base: "/",
  trailingSlash: "never",
  integrations: [
    sitemap({
      filter: (page) => !/\/ar\/?$/.test(new URL(page).pathname),
    }),
  ],
});
