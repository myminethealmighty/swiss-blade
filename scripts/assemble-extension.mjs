import { cpSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const outDir = join(process.cwd(), "out");
const publicDir = join(process.cwd(), "public");
const blockedTokens = ["ActiveXObject", "IE_PROTO", "htmlfile"];

function assertStoreReadable(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stats = statSync(path);

    if (stats.isDirectory()) {
      assertStoreReadable(path);
      continue;
    }

    if (!entry.endsWith(".js")) continue;

    const source = readFileSync(path, "utf8");
    const token = blockedTokens.find((candidate) => source.includes(candidate));

    if (token) {
      throw new Error(`${path} contains "${token}". Chrome Web Store treats that minified polyfill as obfuscated code.`);
    }
  }
}

rmSync(outDir, { recursive: true, force: true });
cpSync(publicDir, outDir, {
  recursive: true,
  filter: (source) => !source.endsWith(".DS_Store")
});
assertStoreReadable(outDir);
