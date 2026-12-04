import { readFile } from "node:fs/promises";
import vm from "node:vm";

const files = ["index.html", "main.html", "settings.html"];
const javascriptFiles = ["app.js", "workspace-ui.js"];
let failures = 0;

for (const file of files) {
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

  console.log("✓ " + file + " (" + scripts.length + " inline scripts checked)");
}

for (const file of javascriptFiles) {
  try {
    const source = await readFile(file, "utf8");
    new vm.Script(source, { filename: file });
    console.log("✓ " + file + " (standalone JavaScript syntax checked)");
  } catch (error) {
    console.error("✗ JavaScript syntax error in " + file + ": " + error.message);
    failures++;
  }
}

if (failures) {
  console.error("\nValidation failed with " + failures + " issue(s).");
  process.exitCode = 1;
} else {
  console.log("\nAll dashboard files passed structural and JavaScript syntax checks.");
}