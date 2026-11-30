/*
 * build.js
 * Build assets
 */

import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";

const root = path.join(import.meta.dirname, "..");

/*
 * Build the `github` theme from the CSS provided by
 * the github-markdown-css npm package.
 */

const ghSrc = path.join(root, "node_modules/github-markdown-css/github-markdown-light.css");
const ghDst = path.join(root, "assets/themes/github.min.css");
const ghCss = fs
  .readFileSync(ghSrc, { encoding: "utf8" })
  .replace(/\.markdown-body/g, "body") // Apply styles to the whole document
  .replace(/(list-style-type: lower-.*;)/g, "/* $1 */") // Reset list-style-type to default
  .replace(/(\{\s*padding: 16px)(;\n)/, "$1 !important$2") // Force padding in <pre> blocks
  .replace(/body code br[^{]*\{\s*display: none;?\s*}/, ""); // Mermaid needs <br> to be displayed
const ghMinCss = esbuild.transformSync(ghCss, { loader: "css", minify: true }).code;
fs.mkdirSync(path.dirname(ghDst), { recursive: true });
fs.writeFileSync(ghDst, ghMinCss);

/*
 * Minify additional features CSS & JS files
 */

const featuresDir = path.join(root, "assets/features");
const featuresSrc = fs
  .globSync("*.{css,js}", { exclude: ["*.min.*"], cwd: featuresDir })
  .map((f) => path.join(featuresDir, f));
esbuild.buildSync({
  entryPoints: featuresSrc,
  bundle: false,
  minify: true,
  outdir: featuresDir,
  outExtension: { ".css": ".min.css", ".js": ".min.js" },
  tsconfigRaw: {},
});
