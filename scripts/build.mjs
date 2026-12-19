import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, watch, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const SRC_DIR = path.join(ROOT_DIR, "src");
const ASSETS_DIR = path.join(ROOT_DIR, "assets");
const MANIFEST_PATH = path.join(ROOT_DIR, "manifest.json");
const OUTPUT_PATH = path.join(ROOT_DIR, "theme.css");

function parseArgs(argv) {
  const options = {
    check: false,
    watch: false,
    vault: process.env.OBSIDIAN_VAULT || "",
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--check") {
      options.check = true;
    } else if (arg === "--watch") {
      options.watch = true;
    } else if (arg === "--vault") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) {
        throw new Error("--vault requires a path argument");
      }
      options.vault = value;
      i += 1;
    } else if (arg.startsWith("--vault=")) {
      options.vault = arg.slice("--vault=".length);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function normalizeLf(text) {
  return text.replace(/\r\n/g, "\n").trim();
}

function generateThemeCss() {
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
  const header = [
    `/* ${manifest.name} ${manifest.version} · Obsidian desktop & mobile`,
    "   Embedded offline light and dark landscapes at EOF. */",
  ].join("\n");

  const partialNames = readdirSync(SRC_DIR)
    .filter((name) => name.endsWith(".css"))
    .sort((a, b) => a.localeCompare(b, "en"));

  if (partialNames.length === 0) {
    throw new Error(`No CSS partials found in ${SRC_DIR}`);
  }

  const sections = [header];
  for (const name of partialNames) {
    const content = normalizeLf(readFileSync(path.join(SRC_DIR, name), "utf8"));
    if (content) {
      sections.push(content);
    }
  }

  const lightBase64 = readFileSync(path.join(ASSETS_DIR, "veil-light.webp")).toString("base64");
  const darkBase64 = readFileSync(path.join(ASSETS_DIR, "veil-dark.webp")).toString("base64");

  const artworkBlock = [
    "/* Embedded Veil landscapes · original offline WebP artwork */",
    "body.theme-light {",
    `  --veil-image: url("data:image/webp;base64,${lightBase64}");`,
    "}",
    "",
    "body.theme-dark {",
    `  --veil-image: url("data:image/webp;base64,${darkBase64}");`,
    "}",
  ].join("\n");

  sections.push(artworkBlock);

  return {
    manifest,
    partialCount: partialNames.length,
    css: `${sections.join("\n\n")}\n`,
  };
}

function syncToVault(vaultPath, themeName) {
  const targetDir = path.join(path.resolve(vaultPath), ".obsidian", "themes", themeName);
  mkdirSync(targetDir, { recursive: true });
  copyFileSync(MANIFEST_PATH, path.join(targetDir, "manifest.json"));
  copyFileSync(OUTPUT_PATH, path.join(targetDir, "theme.css"));
  console.log(`Synced ${themeName} to ${targetDir}`);
}

function runBuild(options) {
  const { manifest, partialCount, css } = generateThemeCss();

  if (options.check) {
    if (!existsSync(OUTPUT_PATH)) {
      console.error("Build check failed: theme.css does not exist. Run `npm run build`.");
      process.exitCode = 1;
      return;
    }
    const current = readFileSync(OUTPUT_PATH, "utf8");
    if (current !== css) {
      console.error("Build check failed: theme.css is out of date with src/ or assets/. Run `npm run build`.");
      process.exitCode = 1;
      return;
    }
    console.log(`Build check passed: theme.css (${Buffer.byteLength(css, "utf8")} bytes) is up to date.`);
    return;
  }

  writeFileSync(OUTPUT_PATH, css, "utf8");
  console.log(`Built theme.css (${Buffer.byteLength(css, "utf8")} bytes from ${partialCount} partials).`);

  if (options.vault) {
    syncToVault(options.vault, manifest.name);
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  runBuild(options);

  if (!options.watch) {
    return;
  }

  let timer = null;
  const scheduleRebuild = () => {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      try {
        runBuild(options);
      } catch (err) {
        console.error(err instanceof Error ? err.message : String(err));
      }
    }, 100);
  };

  for (const target of [SRC_DIR, ASSETS_DIR, MANIFEST_PATH]) {
    watch(target, scheduleRebuild);
  }
  console.log("Watching src/, assets/, and manifest.json for changes...");
}

main();
