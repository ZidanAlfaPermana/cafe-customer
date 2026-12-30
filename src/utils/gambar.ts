import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { config } from "../config/env.config";
import { ValidationError } from "./AppError";

export const URL_GAMBAR_MENU = "/asset/image/menu";

function kenaliEkstensi(isi: Buffer): "jpg" | "png" | "webp" | null {
    if (isi.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
    if (isi.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
    if (isi.toString("ascii", 0, 4) === "RIFF" && isi.toString("ascii", 8, 12) === "WEBP") return "webp";
    return null;
}

export async function simpanGambarMenu(isi: Buffer): Promise<string> {
    const ekstensi = kenaliEkstensi(isi);
    if (!ekstensi) {
        throw new ValidationError([{ field: "image", pesan: "Gambar harus berformat JPG, PNG, atau WEBP" }]);
    }

    await mkdir(config.upload.menuDir, { recursive: true });
    const nama = `${randomUUID()}.${ekstensi}`;
    await writeFile(path.join(config.upload.menuDir, nama), isi);
    return `${URL_GAMBAR_MENU}/${nama}`;
}

export async function hapusGambarMenu(url?: string | null): Promise<void> {
    if (!url) return;
    await unlink(path.join(config.upload.menuDir, path.basename(url))).catch(() => {});
}
