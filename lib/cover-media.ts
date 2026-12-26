import { eq, sql } from "drizzle-orm";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { isAbsolute, join, resolve } from "node:path";
import { getDb } from "../db";
import { coverMedia } from "../db/schema";
import { isUploadedCover } from "./brand-assets";

export const maxCoverBytes = 5 * 1024 * 1024;
export const coverPrefix = "/media/cover/";
const types = new Set(["image/jpeg", "image/png", "image/webp"]);

export class CoverError extends Error {
  constructor(message: string, readonly status = 400) { super(message); }
}

function detectImage(data: Uint8Array) {
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => data[index] === byte)) return "image/png";
  if (String.fromCharCode(...data.slice(0, 4)) === "RIFF" && String.fromCharCode(...data.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

function uploadDirectory() {
  const directory = process.env.UPLOAD_DIR?.trim();
  const isServerless = Boolean(process.env.VERCEL || process.env.NETLIFY);
  const local = process.env.SITE_ORIGIN?.startsWith("https://") !== true && !isServerless;
  if (directory) {
    if (isAbsolute(directory)) return directory;
    if (local) return resolve(directory);
    throw new CoverError("Image storage is unavailable. Configure an absolute UPLOAD_DIR.", 503);
  }
  return local ? resolve("uploads") : null;
}

let coverTablePromise: Promise<void> | null = null;

async function ensureCoverTable() {
  if (!coverTablePromise) {
    coverTablePromise = getDb().execute(sql.raw(
      "CREATE TABLE IF NOT EXISTS cover_media ("
      + "id CHAR(36) PRIMARY KEY, "
      + "mime VARCHAR(32) NOT NULL, "
      + "data MEDIUMBLOB NOT NULL, "
      + "created_at VARCHAR(32) NOT NULL"
      + ") ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin",
    )).then(() => undefined).catch(error => {
      coverTablePromise = null;
      throw error;
    });
  }
  return coverTablePromise;
}

export async function saveCover(value: FormDataEntryValue | null) {
  if (!(value instanceof File) || !value.size) return "";
  if (value.size > maxCoverBytes || !types.has(value.type)) throw new CoverError("Choose a JPG, PNG, or WebP image up to 5 MB.");
  const bytes = new Uint8Array(await value.arrayBuffer());
  if (detectImage(bytes) !== value.type) throw new CoverError("The image does not match its file type.");

  const id = crypto.randomUUID();
  const directory = uploadDirectory();
  if (directory) {
    const destination = join(/* turbopackIgnore: true */ directory, id);
    const temporary = `${destination}.tmp`;
    try {
      await mkdir(directory, { recursive: true, mode: 0o700 });
      await writeFile(temporary, bytes, { flag: "wx", mode: 0o600 });
      await rename(temporary, destination);
    } catch (error) {
      await rm(temporary, { force: true }).catch(console.error);
      console.error("Could not write studio artwork", error);
      throw new CoverError("Image storage is unavailable. Check the upload directory settings.", 503);
    }
    return `${coverPrefix}${id}`;
  }

  try {
    await ensureCoverTable();
    await getDb().insert(coverMedia).values({
      id,
      mime: value.type,
      data: Buffer.from(bytes),
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Could not store studio artwork in database", error);
    throw new CoverError("Image storage is unavailable. Check your database connection.", 503);
  }
  return `${coverPrefix}${id}`;
}

export async function readCover(cover: string) {
  if (!isUploadedCover(cover)) return null;
  const id = cover.slice(coverPrefix.length);

  let directory: string | null = null;
  try { directory = uploadDirectory(); }
  catch (error) {
    if (!(error instanceof CoverError)) throw error;
  }
  if (directory) {
    try {
      const bytes = await readFile(/* turbopackIgnore: true */ join(/* turbopackIgnore: true */ directory, id));
      const type = detectImage(bytes);
      if (type) return { bytes, type };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  try {
    await ensureCoverTable();
    const [stored] = await getDb().select({ mime: coverMedia.mime, data: coverMedia.data })
      .from(coverMedia).where(eq(coverMedia.id, id)).limit(1);
    if (!stored) return null;
    const bytes = new Uint8Array(stored.data);
    const type = detectImage(bytes);
    return type ? { bytes, type } : null;
  } catch (error) {
    console.error("Could not read studio artwork from database", error);
    return null;
  }
}

export async function deleteCover(cover: string) {
  if (!isUploadedCover(cover)) return;
  const id = cover.slice(coverPrefix.length);
  try {
    const directory = uploadDirectory();
    if (directory) {
      await rm(join(/* turbopackIgnore: true */ directory, id), { force: true });
    }
  } catch (error) {
    console.error("Could not remove unused disk artwork", error);
  }
  try {
    await ensureCoverTable();
    await getDb().delete(coverMedia).where(eq(coverMedia.id, id));
  } catch (error) {
    console.error("Could not remove unused database artwork", error);
  }
}
