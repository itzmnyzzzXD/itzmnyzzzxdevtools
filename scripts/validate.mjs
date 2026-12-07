import { readFile } from "node:fs/promises";
import vm from "node:vm";

const htmlFiles = ["index.html", "main.html", "settings.html", "jarvis.html"];
const classicJavaScriptFiles = ["app.js", "jarvis.js"];
const moduleJavaScriptFiles = ["workspace-ui.js", "GlassSurface.js", "devverse-features.js", "devverse-studio.js"];
let failures = 0;

for (const file of htmlFiles) {
  let html;
  try {
    html = await readFile(file, "utf8");
  } catch (error) {
    console.error("✗ Missing " + file + ": " + error.message);
    failures++;
    continue;
  }

  if (!/^<!doctype html>/i.test(html.trim())) {
    console.error("✗ " + file + " is missing its HTML doctype.");
    failures++;
  }

  if (!/<\/html>\s*$/i.test(html)) {
    console.error("✗ " + file + " has no closing </html> tag.");
    failures++;
  }

  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map(match => match[1]);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length) {
    console.error("✗ Duplicate IDs in " + file + ": " + [...new Set(duplicates)].join(", "));
    failures++;
  }

  const scripts = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  for (let index = 0; index < scripts.length; index++) {
    try {
      new vm.Script(scripts[index][1], { filename: file + ":inline-script-" + (index + 1) });
    } catch (error) {
      console.error("✗ JavaScript syntax error in " + file + ": " + error.message);
      failures++;
    }
  }

  if (file === "main.html" && !/<script\b(?=[^>]*\btype=["']module["'])(?=[^>]*\bsrc=["']workspace-ui\.js(?:\?[^"']*)?["'])[^>]*><\/script>/i.test(html)) {
    console.error("✗ main.html must load workspace-ui.js as an ES module.");
    failures++;
  }

  console.log("✓ " + file + " (" + scripts.length + " inline scripts checked)");
}

for (const file of classicJavaScriptFiles) {
  try {
    const source = await readFile(file, "utf8");
    new vm.Script(source, { filename: file });
    console.log("✓ " + file + " (classic JavaScript syntax checked)");
  } catch (error) {
    console.error("✗ JavaScript syntax error in " + file + ": " + error.message);
    failures++;
  }
}

for (const file of moduleJavaScriptFiles) {
  try {
    let source = await readFile(file, "utf8");

    if (file === "workspace-ui.js") {
      if (!/^import\s+GlassSurface\s+from\s+["']\.\/GlassSurface\.js(?:\?[^"']*)?["'];/m.test(source)) {
        throw new Error("GlassSurface module import is missing or malformed.");
      }
      source = source.replace(/^import\s+GlassSurface\s+from\s+["']\.\/GlassSurface\.js(?:\?[^"']*)?["'];\s*/m, "");
    }

    if (file === "GlassSurface.js") {
      if (!/^export\s+default\s+class\s+GlassSurface/m.test(source)) {
        throw new Error("Default GlassSurface class export is missing.");
      }
      source = source.replace(/^export\s+default\s+class\s+GlassSurface/m, "class GlassSurface");
    }

    new vm.Script(source, { filename: file + " (module body)" });
    console.log("✓ " + file + " (ES module body syntax checked)");
  } catch (error) {
    console.error("✗ JavaScript module syntax error in " + file + ": " + error.message);
    failures++;
  }
}

if (failures) {
  console.error("\nValidation failed with " + failures + " issue(s).");
  process.exitCode = 1;
} else {
  console.log("\nAll dashboard files passed structural and JavaScript syntax checks.");
}
