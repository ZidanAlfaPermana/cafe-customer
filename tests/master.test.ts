import * as E from "../src/entities";
import { api, bearer, bodyOrder, buatData, buatStaff, db, siapkanDatabase, UUID_KOSONG } from "./helpers/db";

siapkanDatabase();
let token: string;
let data: Awaited<ReturnType<typeof buatData>>;
beforeEach(async () => {
    token = (await buatStaff()).token;
    data = await buatData();
});

const KASUS = [
    { path: "tables", entity: E.Tables, key: "table", baru: { name: "Meja 2", qr_token: "qr-2" }, ubah: { name: "Teras", qr_token: "qr-1" }, salah: { name: "" }, duplikat: { name: "Meja 9", qr_token: "qr-1" }, panjang: { name: "a".repeat(31), qr_token: "qr-3" } },
    { path: "categories", entity: E.Categories, key: "category", baru: { name: "Teh" }, ubah: { name: "Kopi Susu" }, salah: { name: "" }, duplikat: { name: "Kopi" }, panjang: { name: "a".repeat(51) } },
    { path: "menus", entity: E.Menus, key: "menu", baru: { name: "Mocha", price: 25000 }, ubah: { name: "Latte Besar", price: 30000 }, salah: { name: "X1", price: -1 }, duplikat: null, panjang: { name: "a".repeat(101), price: 1 } },
] as const;

describe.each(KASUS)("/$path", (k) => {
    const url = `/api/v1/${k.path}`;
    const repo = () => db<any>(k.entity as any);
    const id = () => (data as any)[k.key].id as string;

    test("GET list dan detail (publik)", async () => {
        const list = await api().get(url).expect(200);
        expect(list.body.meta.total).toBe(1);
        const res = await api().get(`${url}/${id()}`).expect(200);
        expect(res.body.data.id).toBe(id());
        expect(res.body.data.qr_token).toBeUndefined();
    });

    test("GET error: 422 dan 404", async () => {
        await api().get(`${url}?sortBy=ngawur`).expect(422);
        await api().get(`${url}?limit=1000`).expect(422);
        await api().get(`${url}/bukan-uuid`).expect(422);
        await api().get(`${url}/${UUID_KOSONG}`).expect(404);
    });

    test("POST tersimpan di database", async () => {
        const res = await api().post(url).set(bearer(token)).send(k.baru).expect(201);
        expect(await repo().findOneBy({ id: res.body.data.id })).toMatchObject(k.baru);
    });

    test("POST tidak valid tidak menambah data", async () => {
        await api().post(url).set(bearer(token)).send(k.salah).expect(422);
        await api().post(url).set(bearer(token)).send({ ...k.baru, asing: 1 }).expect(422);
        if (k.duplikat) await api().post(url).set(bearer(token)).send(k.duplikat).expect(409);
        expect(await repo().count()).toBe(1);
    });

    test("POST teks terlalu panjang -> 422, bukan 500", async () => {
        await api().post(url).set(bearer(token)).send(k.panjang).expect(422);
    });

    test("PUT berubah di database; id tidak ada 404", async () => {
        await api().put(`${url}/${id()}`).set(bearer(token)).send(k.ubah).expect(200);
        expect(await repo().findOneBy({ id: id() })).toMatchObject(k.ubah);
        await api().put(`${url}/${UUID_KOSONG}`).set(bearer(token)).send(k.ubah).expect(404);
    });

    test("DELETE terhapus, lalu 404", async () => {
        await api().delete(`${url}/${id()}`).set(bearer(token)).expect(204);
        expect(await repo().findOneBy({ id: id() })).toBeNull();
        await api().delete(`${url}/${id()}`).set(bearer(token)).expect(404);
    });
});

test("filter, pencarian, dan sort menghasilkan data yang benar", async () => {
    await db(E.Menus).save(db(E.Menus).create({ name: "Air", price: 5000, isAvailable: false }));
    const nama = async (q: string) => (await api().get(`/api/v1/menus?${q}`).expect(200)).body.data.map((m: any) => m.name);
    expect(await nama("sortBy=price&order=ASC")).toEqual(["Air", "Latte"]);
    expect(await nama("sortBy=price&order=DESC")).toEqual(["Latte", "Air"]);
    expect(await nama("isAvailable=false")).toEqual(["Air"]);
    expect(await nama(`categoryId=${data.category.id}`)).toEqual(["Latte"]);
    expect(await nama("q=lat")).toEqual(["Latte"]);
    expect(await nama("q=%25")).toEqual([]);
});

test("meja atau menu yang sudah dipakai order tidak bisa dihapus (409)", async () => {
    await api().post("/api/v1/orders").send(bodyOrder(data.table.id, data.menu.id)).expect(201);
    await api().delete(`/api/v1/tables/${data.table.id}`).set(bearer(token)).expect(409);
    await api().delete(`/api/v1/menus/${data.menu.id}`).set(bearer(token)).expect(409);
});

test("pesan 404 meja tidak berulang", async () => {
    const res = await api().delete(`/api/v1/tables/${UUID_KOSONG}`).set(bearer(token)).expect(404);
    expect(res.body.error.pesan).not.toMatch(/tidak ditemukan tidak ditemukan/);
});
