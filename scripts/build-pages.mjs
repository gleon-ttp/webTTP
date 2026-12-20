// Static build for GitHub Pages: https://<owner>.github.io/<repo>/
// The contact API needs a server, so it is set aside during the export and restored afterwards.
import { execSync } from "node:child_process";
import { existsSync, renameSync, writeFileSync } from "node:fs";

const repo = process.env.PAGES_REPO || "webTTP";
const owner = process.env.PAGES_OWNER || "gleon-ttp";
const api = "src/app/api";
const parked = "api.parked";

const env = {
  ...process.env,
  STATIC_EXPORT: "1",
  NEXT_PUBLIC_STATIC_EXPORT: "1",
  NEXT_PUBLIC_BASE_PATH: `/${repo}`,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || `https://${owner}.github.io/${repo}`,
};

if (existsSync(api)) renameSync(api, parked);
try {
  execSync("npx next build", { stdio: "inherit", env });
  writeFileSync("out/.nojekyll", ""); // keep the _next folder
  console.log("\nStatic site ready in ./out");
} finally {
  if (existsSync(parked)) renameSync(parked, api);
}
