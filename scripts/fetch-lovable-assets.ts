/**
 * Download every Lovable asset pointer into the repo.
 *
 * Reads src/assets/**\/*.asset.json, requests its `url` from the Lovable preview,
 * then from the live site if that fails, and writes the bytes next to the pointer
 * (logo.png.asset.json → logo.png). Also copies each file to public/media/<id>/<name>
 * so JSON and CSS that store the old /__l5e path can be rewritten to /media/<id>/<name>.
 *
 * Run: node --experimental-strip-types scripts/fetch-lovable-assets.ts
 * Does not invent a stand-in image. Failures are printed and written to
 * scripts/lovable-asset-failures.json.
 */
import { mkdir, readFile, readdir, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const PREVIEW = "https://id-preview--3372ad18-e04e-44f1-84bd-56d5bbdc487b.lovable.app";
/** Live origins recorded in the site (GeoInTime, then the published Digit origin). */
const LIVE = ["https://geointime.com", "https://digit-erp.com"];
/** The Lovable app named in README.md. Used only after the hosts above 404. */
const LOVABLE_APP = "https://geo27.lovable.app";
const CONCURRENCY = 6;

type Pointer = { file: string; urlPath: string; dest: string; projectId?: string; bytes?: number };

type Failure = { file: string; url: string; reason: string };

const failures: Failure[] = [];

async function walk(dir: string, out: string[]) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (entry.name.endsWith(".asset.json")) out.push(full);
  }
}

function looksLikeAsset(buf: Buffer, contentType: string): boolean {
  if (buf.length < 16) return false;
  const head = buf.subarray(0, 16).toString("utf8").trimStart().toLowerCase();
  if (head.startsWith("<!doctype") || head.startsWith("<html") || head.startsWith("{") || head.startsWith("[")) return false;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return true;
  if (buf.subarray(0, 3).toString("ascii") === "GIF") return true;
  if (buf.subarray(0, 5).toString("ascii") === "%PDF-") return true;
  const type = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  return type.startsWith("image/") || type === "application/pdf" || type === "application/octet-stream";
}

function hostsFor(projectId?: string): string[] {
  const own = projectId ? `https://id-preview--${projectId}.lovable.app` : "";
  return [...new Set([PREVIEW, ...LIVE, own, LOVABLE_APP].filter(Boolean))];
}

async function download(urlPath: string, projectId?: string): Promise<{ buf: Buffer; host: string } | { error: string }> {
  const reasons: string[] = [];
  for (const host of hostsFor(projectId)) {
    const url = host + urlPath;
    try {
      const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(30_000) });
      if (!response.ok) {
        reasons.push(`${host} → HTTP ${response.status}`);
        continue;
      }
      const buf = Buffer.from(await response.arrayBuffer());
      const type = response.headers.get("content-type") ?? "";
      if (!looksLikeAsset(buf, type)) {
        reasons.push(`${host} → not an image or pdf (${type || "no content-type"}, ${buf.length} bytes)`);
        continue;
      }
      return { buf, host };
    } catch (error) {
      reasons.push(`${host} → ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return { error: reasons.join("; ") };
}

async function pool<T>(items: T[], worker: (item: T) => Promise<void>) {
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = items[index];
      index += 1;
      if (current) await worker(current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, () => run()));
}

async function main() {
  const files: string[] = [];
  await walk(path.join(ROOT, "src/assets"), files);
  const pointers: Pointer[] = [];
  for (const file of files) {
    const raw = JSON.parse(await readFile(file, "utf8")) as { url?: string; project_id?: string };
    if (typeof raw.url !== "string" || !raw.url.startsWith("/__l5e/")) {
      failures.push({ file: path.relative(ROOT, file), url: String(raw.url ?? ""), reason: "pointer has no /__l5e url" });
      continue;
    }
    pointers.push({
      file,
      urlPath: raw.url.split("?")[0] ?? raw.url,
      dest: file.slice(0, -".asset.json".length),
      ...(typeof raw.project_id === "string" ? { projectId: raw.project_id } : {}),
    });
  }

  let saved = 0;
  await pool(pointers, async (pointer) => {
    try {
      const existing = await readFile(pointer.dest);
      if (looksLikeAsset(existing, "application/octet-stream")) {
        saved += 1;
        return;
      }
    } catch { /* not downloaded yet */ }
    const result = await download(pointer.urlPath, pointer.projectId);
    if ("error" in result) {
      failures.push({ file: path.relative(ROOT, pointer.file), url: pointer.urlPath, reason: result.error });
      console.error(`FAIL ${pointer.urlPath}\n  ${result.error}`);
      return;
    }
    await mkdir(path.dirname(pointer.dest), { recursive: true });
    await writeFile(pointer.dest, result.buf);
    const parts = pointer.urlPath.split("/").filter(Boolean);
    const id = parts[2];
    const name = parts[3];
    if (id && name) {
      const pub = path.join(ROOT, "public/media", id, name);
      await mkdir(path.dirname(pub), { recursive: true });
      await copyFile(pointer.dest, pub);
    }
    pointer.bytes = result.buf.length;
    saved += 1;
    console.log(`ok ${path.relative(ROOT, pointer.dest)} (${result.buf.length} from ${result.host})`);
  });

  const report = path.join(ROOT, "scripts/lovable-asset-failures.json");
  if (failures.length) await writeFile(report, JSON.stringify(failures, null, 2) + "\n");
  else try { await import("node:fs/promises").then((fs) => fs.unlink(report)); } catch { /* no previous report */ }
  console.log(`\n${saved} saved, ${failures.length} failed, ${pointers.length} pointers`);
  if (failures.length) process.exitCode = 1;
}

await main();
