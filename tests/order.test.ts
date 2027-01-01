import * as E from "../src/entities";
import { api, bearer, bodyOrder, buatData, buatStaff, db, siapkanDatabase, UUID_KOSONG } from "./helpers/db";

siapkanDatabase();
let token: string;
let d: Awaited<ReturnType<typeof buatData>>;
beforeEach(async () => {
    token = (await buatStaff()).token;
    d = await buatData();
});

const pesan = async (extra: object = {}) =>
    (await api().post("/api/v1/orders").send(bodyOrder(d.table.id, d.menu.id, extra)).expect(201)).body.data;
const status = (id: string, s: string) => api().patch(`/api/v1/orders/${id}/status`).set(bearer(token)).send({ status: s });

test("pelanggan memesan: total dan snapshot dihitung server", async () => {
    const res = await api().post("/api/v1/orders").send(bodyOrder(d.table.id, d.menu.id)).expect(201);
    expect(res.body.data).toMatchObject({ totalAmount: 40000, status: "WAITING_PAYMENT" });
    expect(String(res.headers["set-cookie"])).toContain("guest_session=");
    expect(await db(E.OrderItems).findOneBy({})).toMatchObject({ unitPrice: 20000, subtotal: 40000, menuNameSnapshot: "Latte" });
});

/*test("QRIS tidak langsung lunas", async () => {
    expect((await pesan({ paymentMethod: "QRIS" })).status).toBe("WAITING_PAYMENT");
});*/

test("request ulang dengan cookie dan key sama tidak membuat order ganda", async () => {
    const tamu = require("supertest").agent(require("../src/app").app);
    const body = bodyOrder(d.table.id, d.menu.id);
    const a = await tamu.post("/api/v1/orders").send(body).expect(201);
    const b = await tamu.post("/api/v1/orders").send(body).expect(201);
    expect(b.body.data.id).toBe(a.body.data.id);
    await api().post("/api/v1/orders").send(body).expect(409);
    expect(await db(E.Orders).count()).toBe(1);
});

test.each([
    ["total dari client", { totalAmount: 1 }],
    ["items kosong", { items: [] }],
    ["qty nol", { items: [{ menuId: UUID_KOSONG, qty: 0 }] }],
    ["menu tidak ada", { items: [{ menuId: UUID_KOSONG, qty: 1 }] }],
    ["meja tidak ada", { tableId: UUID_KOSONG }],
    ["metode salah", { paymentMethod: "UTANG" }],
])("order ditolak 422: %s", async (_nama, extra) => {
    await api().post("/api/v1/orders").send(bodyOrder(d.table.id, d.menu.id, extra)).expect(422);
    expect(await db(E.Orders).count()).toBe(0);
});

test("menu habis atau meja nonaktif ditolak", async () => {
    await db(E.Menus).update(d.menu.id, { isAvailable: false });
    await api().post("/api/v1/orders").send(bodyOrder(d.table.id, d.menu.id)).expect(422);
    await db(E.Menus).update(d.menu.id, { isAvailable: true });
    await db(E.Tables).update(d.table.id, { is_active: false });
    await api().post("/api/v1/orders").send(bodyOrder(d.table.id, d.menu.id)).expect(422);
});

test("total melebihi batas integer -> 422, bukan 500", async () => {
    await db(E.Menus).update(d.menu.id, { price: 100_000_000 });
    await api().post("/api/v1/orders").send(bodyOrder(d.table.id, d.menu.id, { items: [{ menuId: d.menu.id, qty: 100 }] })).expect(422);
});

const MENIT = 60_000;
const pesanSebagaiTamu = async () => {
    const tamu = require("supertest").agent(require("../src/app").app);
    const res = await tamu.post("/api/v1/orders").send(bodyOrder(d.table.id, d.menu.id)).expect(201);
    return { tamu, id: res.body.data.id as string };
};

test("detail: pemesan bisa melihat tanpa sessionId; 404 dan 422", async () => {
    const { tamu, id } = await pesanSebagaiTamu();
    const res = await tamu.get(`/api/v1/orders/${id}`).expect(200);
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.sessionId).toBeUndefined();
    await tamu.get(`/api/v1/orders/${UUID_KOSONG}`).expect(404);
    await tamu.get("/api/v1/orders/abc").expect(422);
});

test("pelanggan lain tidak bisa melihat order, staff bisa", async () => {
    const { id } = await pesanSebagaiTamu();
    const lain = await pesanSebagaiTamu();
    await api().get(`/api/v1/orders/${id}`).expect(404);
    await lain.tamu.get(`/api/v1/orders/${id}`).expect(404);
    await api().get(`/api/v1/orders/${id}`).set(bearer(token)).expect(200);
    await api().get(`/api/v1/orders/${id}`).set(bearer("rusak")).expect(401);
});

test("10 menit setelah selesai: tersembunyi dari pemesan, tetap ada untuk staff", async () => {
    const { tamu, id } = await pesanSebagaiTamu();
    for (const s of ["PAID", "PREPARING", "COMPLETED"]) await status(id, s).expect(200);
    expect((await db(E.Orders).findOneByOrFail({ id })).finishedAt).not.toBeNull();

    await db(E.Orders).update(id, { finishedAt: new Date(Date.now() - 9 * MENIT) });
    await tamu.get(`/api/v1/orders/${id}`).expect(200);
    await db(E.Orders).update(id, { finishedAt: new Date(Date.now() - 11 * MENIT) });
    await tamu.get(`/api/v1/orders/${id}`).expect(404);

    await api().get(`/api/v1/orders/${id}`).set(bearer(token)).expect(200);
    expect(await db(E.Orders).count()).toBe(1);
});

test("staff: list dan filter status", async () => {
    await pesan();
    const ada = await api().get("/api/v1/orders?status=WAITING_PAYMENT").set(bearer(token)).expect(200);
    const kosong = await api().get("/api/v1/orders?status=PAID").set(bearer(token)).expect(200);
    expect([ada.body.meta.total, kosong.body.meta.total]).toEqual([1, 0]);
    await api().get("/api/v1/orders?status=NGAWUR").set(bearer(token)).expect(422);
});

test("alur status benar, lompat status ditolak", async () => {
    const { id } = await pesan();
    await status(id, "COMPLETED").expect(422);
    await status(id, "PAID").expect(200);
    expect((await db(E.Orders).findOneBy({ id }))!.paidAt).not.toBeNull();
    await status(id, "PREPARING").expect(200);
    await status(id, "COMPLETED").expect(200);
    await status(id, "PAID").expect(422);
    await status(UUID_KOSONG, "PAID").expect(404);
});

test("order yang sudah lewat batas bayar tidak bisa dilunasi", async () => {
    const { id } = await pesan();
    await db(E.Orders).update(id, { expiresAt: new Date(Date.now() - 60_000) });
    await status(id, "PAID").expect(422);
});

test("hapus order ikut menghapus item", async () => {
    const { id } = await pesan();
    await api().delete(`/api/v1/orders/${id}`).set(bearer(token)).expect(204);
    expect(await db(E.OrderItems).count()).toBe(0);
    await api().delete(`/api/v1/orders/${id}`).set(bearer(token)).expect(404);
});

test("order-items: list, detail, error", async () => {
    const o = await pesan();
    const list = await api().get(`/api/v1/order-items?orderId=${o.id}`).set(bearer(token)).expect(200);
    expect(list.body.meta.total).toBe(1);
    await api().get(`/api/v1/order-items/${list.body.data[0].id}`).set(bearer(token)).expect(200);
    await api().get(`/api/v1/order-items/${UUID_KOSONG}`).set(bearer(token)).expect(404);
    await api().get("/api/v1/order-items?orderId=abc").set(bearer(token)).expect(422);
});

test("nama meja di order ikut berubah saat meja diganti namanya, tanpa membocorkan qr_token", async () => {
    const { id } = await pesan();
    await db(E.Tables).update(d.table.id, { name: "Teras 5" });

    const detail = await api().get(`/api/v1/orders/${id}`).set(bearer(token)).expect(200);
    const list = await api().get("/api/v1/orders").set(bearer(token)).expect(200);
    const ubah = await status(id, "PAID").expect(200);

    for (const order of [detail.body.data, list.body.data[0], ubah.body.data]) {
        expect(order.table).toEqual({ id: d.table.id, name: "Teras 5" });
    }
});
