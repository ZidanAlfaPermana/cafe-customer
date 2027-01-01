import request from "supertest";
import { app } from "../src/app";
import * as E from "../src/entities";
import { MAKS_SUKA_PER_MEJA_PER_HARI } from "../src/services/likes.service";
import { api, bearer, bodyOrder, buatData, buatStaff, db, siapkanDatabase, UUID_KOSONG } from "./helpers/db";

siapkanDatabase();
let token: string;
let d: Awaited<ReturnType<typeof buatData>>;
beforeEach(async () => {
    token = (await buatStaff()).token;
    d = await buatData();
});

const url = () => `/api/v1/menus/${d.menu.id}/like`;
const scan = async () => {
    const tamu = request.agent(app);
    await tamu.post("/api/v1/guest/session").send({ qrToken: "qr-1" }).expect(200);
    return tamu;
};

test("tanpa scan QR tidak bisa suka; QR salah ditolak", async () => {
    await api().post(url()).expect(403);
    await api().post(url()).set("Cookie", "guest_pass=palsu").expect(403);
    await api().post("/api/v1/guest/session").send({ qrToken: d.table.id }).expect(403);
    await api().post("/api/v1/guest/session").send({}).expect(422);
    expect(await db(E.MenuLikes).count()).toBe(0);
});

test("suka berulang tetap satu; bisa dibatalkan", async () => {
    const tamu = await scan();
    await tamu.post(url()).expect(200);
    const res = await tamu.post(url()).expect(200);
    expect(res.body.data).toEqual({ disukai: true, totalSuka: 1 });
    expect((await tamu.delete(url()).expect(200)).body.data.totalSuka).toBe(0);
    await tamu.post(`/api/v1/menus/${UUID_KOSONG}/like`).expect(404);
});

test("sesi baru terus-menerus dibatasi per meja", async () => {
    for (let i = 0; i < MAKS_SUKA_PER_MEJA_PER_HARI; i++) await (await scan()).post(url()).expect(200);
    await (await scan()).post(url()).expect(429);
    expect(await db(E.MenuLikes).count()).toBe(MAKS_SUKA_PER_MEJA_PER_HARI);
});

test("tiket tamu tidak bisa dipakai sebagai token staff", async () => {
    const res = await api().post("/api/v1/guest/session").send({ qrToken: "qr-1" }).expect(200);
    const tiket = String(res.headers["set-cookie"]).match(/guest_pass=([^;]+)/)![1];
    await api().get("/api/v1/orders").set(bearer(tiket)).expect(401);
});

test("qr_token hanya untuk staff", async () => {
    await api().get(`/api/v1/tables/${d.table.id}/qr`).expect(401);
    const res = await api().get(`/api/v1/tables/${d.table.id}/qr`).set(bearer(token)).expect(200);
    expect(res.body.data.qrToken).toBe("qr-1");
});

test("sort popular: terjual dan suka dihitung, order belum dibayar diabaikan", async () => {
    const buatMenu = (name: string) => db(E.Menus).save(db(E.Menus).create({ name, price: 1000, isAvailable: true }));
    const disukai = await buatMenu("Disukai");
    const belumBayar = await buatMenu("Belum Bayar");

    const order = async (menuId: string, qty: number) => (await api().post("/api/v1/orders")
        .send(bodyOrder(d.table.id, menuId, { items: [{ menuId, qty }] })).expect(201)).body.data.id;
    const dibayar = await order(d.menu.id, 1);
    await api().patch(`/api/v1/orders/${dibayar}/status`).set(bearer(token)).send({ status: "PAID" }).expect(200);
    await order(belumBayar.id, 50);
    await (await scan()).post(`/api/v1/menus/${disukai.id}/like`).expect(200);

    const res = await api().get("/api/v1/menus?sortBy=popular&order=DESC").expect(200);
    expect(res.body.data.map((m: any) => m.name)).toEqual(["Latte", "Disukai", "Belum Bayar"]);
    expect(res.body.meta.total).toBe(3);
    const hal2 = await api().get("/api/v1/menus?sortBy=popular&order=DESC&limit=1&page=2").expect(200);
    expect(hal2.body.data.map((m: any) => m.name)).toEqual(["Disukai"]);
});

test("sort terjual hanya menghitung porsi yang dibayar, bukan suka", async () => {
    const buatMenu = (name: string) => db(E.Menus).save(db(E.Menus).create({ name, price: 1000, isAvailable: true }));
    const laris = await buatMenu("Laris");
    const disukai = await buatMenu("Disukai");
    for (const [menuId, qty] of [[d.menu.id, 1], [laris.id, 5]] as const) {
        const res = await api().post("/api/v1/orders")
            .send(bodyOrder(d.table.id, menuId, { items: [{ menuId, qty }] })).expect(201);
        await api().patch(`/api/v1/orders/${res.body.data.id}/status`).set(bearer(token)).send({ status: "PAID" }).expect(200);
    }
    await (await scan()).post(`/api/v1/menus/${disukai.id}/like`).expect(200);

    const res = await api().get("/api/v1/menus?sortBy=terjual&order=DESC").expect(200);
    expect(res.body.data.map((m: any) => m.name)).toEqual(["Laris", "Latte", "Disukai"]);
});
