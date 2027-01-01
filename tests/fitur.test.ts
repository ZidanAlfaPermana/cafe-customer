import { existsSync, readdirSync, rmSync } from "fs";
import path from "path";
import * as E from "../src/entities";
import { ordersService } from "../src/services";
import { api, bearer, bodyOrder, buatData, buatStaff, db, siapkanDatabase } from "./helpers/db";

siapkanDatabase();
const DIR = process.env.UPLOAD_MENU_DIR!;
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(100)]);
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(100)]);
const EMPAT_MB = 4 * 1024 * 1024;
const jumlahFile = () => (existsSync(DIR) ? readdirSync(DIR).length : 0);

let token: string;
let d: Awaited<ReturnType<typeof buatData>>;
beforeEach(async () => {
    rmSync(DIR, { recursive: true, force: true });
    token = (await buatStaff()).token;
    d = await buatData();
});

const kirim = (file: Buffer, nama = "foto.png") =>
    api().post("/api/v1/menus").set(bearer(token))
        .field("name", "Mocha").field("price", "25000").field("isAvailable", "true")
        .field("description", "Kopi cokelat").attach("image", file, nama);

describe("gambar menu", () => {
    test("upload: folder dibuat otomatis, file tersimpan dan bisa diakses", async () => {
        const res = await kirim(PNG).expect(201);
        expect(res.body.data).toMatchObject({ price: 25000, isAvailable: true, description: "Kopi cokelat" });
        expect(existsSync(path.join(DIR, path.basename(res.body.data.imageUrl)))).toBe(true);
        await api().get(res.body.data.imageUrl).expect(200);
    });

    test("tepat 4 MB diterima, lebih 1 byte ditolak 413", async () => {
        await kirim(Buffer.concat([PNG, Buffer.alloc(EMPAT_MB - PNG.length)])).expect(201);
        await kirim(Buffer.concat([PNG, Buffer.alloc(EMPAT_MB - PNG.length + 1)])).expect(413);
        expect(jumlahFile()).toBe(1);
    });

    test("bukan gambar ditolak walau namanya .png", async () => {
        await kirim(Buffer.from("<script>alert(1)</script>")).expect(422);
        expect(jumlahFile()).toBe(0);
        expect(await db(E.Menus).count()).toBe(1);
    });

    test("tanpa token atau data tidak valid: tidak ada file tersimpan", async () => {
        await api().post("/api/v1/menus").attach("image", PNG, "a.png").expect(401);
        await api().post("/api/v1/menus").set(bearer(token)).field("name", "X").attach("image", PNG, "a.png").expect(422);
        expect(jumlahFile()).toBe(0);
    });

    test("ganti gambar menghapus yang lama; hapus menu menghapus gambar", async () => {
        const lama = (await kirim(PNG).expect(201)).body.data;
        const baru = await api().put(`/api/v1/menus/${lama.id}`).set(bearer(token))
            .field("name", "Mocha").field("price", "26000").attach("image", JPG, "b.jpg").expect(200);
        expect(baru.body.data.imageUrl).toMatch(/\.jpg$/);
        expect(jumlahFile()).toBe(1);
        await api().delete(`/api/v1/menus/${lama.id}`).set(bearer(token)).expect(204);
        expect(jumlahFile()).toBe(0);
    });
});

describe("order", () => {
    const buat = (extra: object = {}) => api().post("/api/v1/orders").send(bodyOrder(d.table.id, d.menu.id, extra));
    const lewatkan = (id: string) => db(E.Orders).update(id, { expiresAt: new Date(Date.now() - 1000) });

    test("customerName wajib, customerNote tersimpan", async () => {
        await buat({ customerName: "   " }).expect(422);
        const res = await buat({ customerName: "Sari", customerNote: "Tanpa gula" }).expect(201);
        expect(await db(E.Orders).findOneBy({ id: res.body.data.id })).toMatchObject({ customerName: "Sari", customerNote: "Tanpa gula" });
    });

    test("job membatalkan hanya order yang belum dibayar dan sudah lewat batas", async () => {
        const [basi, segar, lunas] = await Promise.all([buat(), buat(), buat()].map(async (r) => (await r.expect(201)).body.data.id));
        await db(E.Orders).update(lunas, { status: "PAID" });
        await lewatkan(basi);
        await lewatkan(lunas);
        expect(await ordersService.batalkanOrderKedaluwarsa()).toBe(1);
        const status = async (id: string) => (await db(E.Orders).findOneByOrFail({ id })).status;
        expect([await status(basi), await status(segar), await status(lunas)]).toEqual(["EXPIRED", "WAITING_PAYMENT", "PAID"]);
    });

    test("tanpa menunggu job, detail sudah EXPIRED dan tidak bisa dibayar", async () => {
        const id = (await buat().expect(201)).body.data.id;
        await lewatkan(id);
        const detail = await api().get(`/api/v1/orders/${id}`).set(bearer(token)).expect(200);
        expect(detail.body.data.status).toBe("EXPIRED");
        await api().patch(`/api/v1/orders/${id}/status`).set(bearer(token)).send({ status: "PAID" }).expect(422);
    });
});
