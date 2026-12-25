// Versione per GitHub Pages: https://<owner>.github.io/<repo>/
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const repo = process.env.PAGES_REPO || "webTTP";
const owner = process.env.PAGES_OWNER || "gleon-ttp";
execSync("npx next build", {
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_PUBLIC_BASE_PATH: `/${repo}`,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || `https://${owner}.github.io/${repo}`,
  },
});
writeFileSync("out/.nojekyll", "");
