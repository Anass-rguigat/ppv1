import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appPath = path.join(root, "src/App.jsx");
let app = fs.readFileSync(appPath, "utf8");

const eager = new Set(["Layout", "PublicRouteErrorBoundary", "ProtectedRoute"]);
const pageNames = [];
for (const line of app.split("\n")) {
  const m = line.match(/^import\s+(\w+)\s+from\s+["']\.\//);
  if (!m || eager.has(m[1])) continue;
  pageNames.push(m[1]);
}

// Remove page imports (keep react-router, Layout, ProtectedRoute, PublicRouteErrorBoundary)
app = app
  .split("\n")
  .filter((line) => {
    if (!line.startsWith("import ") || !line.includes(" from ")) return true;
    const m = line.match(/^import\s+(\w+)\s+from\s+["']\.\//);
    if (!m) return true;
    return eager.has(m[1]);
  })
  .join("\n");

const header = `import { Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import PublicRouteErrorBoundary from "./components/PublicRouteErrorBoundary";
import ProtectedRoute from "./ims/ProtectedRoute";
import PageLoader from "./components/PageLoader";
import * as Pages from "./app/lazyPages";
`;

app = app.replace(/^import \{ Navigate, Route, Routes \} from "react-router-dom";[\s\S]*?import ProtectedRoute from "\.\/ims\/ProtectedRoute";\r?\n/, "");

if (!app.startsWith("import { Suspense }")) {
  app = header + app.replace(/^import \{ Navigate[\s\S]*?ProtectedRoute from[^;]+;\s*/, "");
}

for (const name of pageNames) {
  const re = new RegExp(`<${name}(\\s|>|/)`, "g");
  app = app.replace(re, `<Pages.${name}$1`);
  const reClose = new RegExp(`</${name}>`, "g");
  app = app.replace(reClose, `</Pages.${name}>`);
}

if (!app.includes("<Suspense")) {
  app = app.replace(
    /export default function App\(\) \{\s*return \(\s*<Routes>/,
    `export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>`,
  );
  app = app.replace(/\s*<\/Routes>\s*\);\s*\}/, `
    </Routes>
    </Suspense>
  );
}`,
  );
}

fs.writeFileSync(appPath, app);
console.log("Patched App.jsx with", pageNames.length, "lazy pages");
