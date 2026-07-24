import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { execSync } from "child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appPath = path.join(root, "src/App.jsx");
let app = fs.readFileSync(appPath, "utf8");
// Après patch lazy, App.jsx n’a plus les imports pages — on lit la liste depuis git
if (!app.match(/^import\s+\w+\s+from\s+["']\.\/pages\//m)) {
  try {
    app = execSync("git show HEAD:src/App.jsx", { cwd: root, encoding: "utf8" });
  } catch {
    console.error("Run from a git repo or restore page imports in App.jsx first.");
    process.exit(1);
  }
}
const eager = new Set(["Layout", "PublicRouteErrorBoundary", "ProtectedRoute"]);
const lazy = [];

for (const line of app.split("\n")) {
  if (!line.startsWith("import ") || !line.includes(" from ")) continue;
  const m = line.match(/^import\s+(\w+)\s+from\s+["'](.+)["'];?/);
  if (!m) continue;
  const [, name, modPath] = m;
  if (eager.has(name) || modPath.startsWith("react")) continue;
  const lazyPath = modPath.startsWith("./") ? `../${modPath.slice(2)}` : modPath;
  lazy.push(`export const ${name} = lazy(() => import("${lazyPath}"));`);
}

const outDir = path.join(root, "src/app");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "lazyPages.js");
let body = `import { lazy } from "react";\n\n${lazy.join("\n")}\n`;

// Pages référencées dans App.jsx mais absentes du snapshot git (ex. observatoire récent)
const appLive = fs.readFileSync(appPath, "utf8");
const extra = [
  ["ObsDomainsListPage", "../pages/ims/observatoire/ObsDomainsListPage"],
  ["ObsDomainFormPage", "../pages/ims/observatoire/ObsDomainFormPage"],
  ["ObsMinistriesListPage", "../pages/ims/observatoire/ObsMinistriesListPage"],
  ["ObsMinistryFormPage", "../pages/ims/observatoire/ObsMinistryFormPage"],
  ["ObsPoliciesListPage", "../pages/ims/observatoire/ObsPoliciesListPage"],
  ["ObsPolicyNewPage", "../pages/ims/observatoire/ObsPolicyNewPage"],
  ["ObsPolicyEditPage", "../pages/ims/observatoire/ObsPolicyEditPage"],
  ["ObsYearsListPage", "../pages/ims/observatoire/ObsYearsListPage"],
  ["ObsYearFormPage", "../pages/ims/observatoire/ObsYearFormPage"],
];
for (const [name, mod] of extra) {
  if (appLive.includes(`Pages.${name}`) && !body.includes(`export const ${name}`)) {
    body += `export const ${name} = lazy(() => import("${mod}"));\n`;
  }
}

fs.writeFileSync(outFile, body);
console.log(`Generated ${lazy.length} lazy page exports`);
