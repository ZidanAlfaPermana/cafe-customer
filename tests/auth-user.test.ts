import * as E from "../src/entities";
import { api, bearer, buatStaff, db, siapkanDatabase } from "./helpers/db";

siapkanDatabase();
const userBaru = { nama: "Budi", email: "budi@kafe.com", password: "rahasia123", status: "aktif" };
const cari = (id: number) => db(E.User).findOneBy({ id });

describe("auth", () => {
    test("login sukses: token, cookie HttpOnly, tanpa password", async () => {
        await buatStaff();
        const res = await api().post("/api/v1/login").send({ email: "staf@kafe.com", password: "rahasia123" }).expect(200);
        expect(res.body.data.accessToken).toEqual(expect.any(String));
        expect(res.body.data.user.password).toBeUndefined();
        expect(String(res.headers["set-cookie"])).toContain("HttpOnly");
    });

    test("login gagal: 401 dengan pesan yang sama, 422 untuk body salah", async () => {
        await buatStaff();
        const a = await api().post("/api/v1/login").send({ email: "staf@kafe.com", password: "salah123" }).expect(401);
        const b = await api().post("/api/v1/login").send({ email: "x@kafe.com", password: "salah123" }).expect(401);
        expect(a.body.error.pesan).toBe(b.body.error.pesan);
        await api().post("/api/v1/login").send({ email: "bukan-email" }).expect(422);
    });

    test("refresh, lalu logout benar-benar mencabut token", async () => {
        const { cookie } = await buatStaff();
        await api().post("/api/v1/refresh").set("Cookie", cookie).expect(200);
        await api().post("/api/v1/logout").set("Cookie", cookie).expect(204);
        await api().post("/api/v1/refresh").set("Cookie", cookie).expect(401);
        expect(await db(E.RefreshToken).count()).toBe(0);
    });

    test("refresh tanpa cookie -> 401, logout tanpa cookie -> 204", async () => {
        await api().post("/api/v1/refresh").expect(401);
        await api().post("/api/v1/logout").expect(204);
    });
});

describe("user", () => {
    let staf: Awaited<ReturnType<typeof buatStaff>>;
    let lain: Awaited<ReturnType<typeof buatStaff>>;
    beforeEach(async () => {
        staf = await buatStaff();
        lain = await buatStaff("lain@kafe.com", "Lain");
    });

    test("GET list, me, dan :id milik sendiri", async () => {
        const list = await api().get("/api/v1/user?sortBy=nama&order=ASC").set(bearer(staf.token)).expect(200);
        expect(list.body.data.map((u: any) => u.nama)).toEqual(["Lain", "Staf"]);
        expect(list.body.data[0].password).toBeUndefined();
        await api().get("/api/v1/user/me").set(bearer(staf.token)).expect(200);
        await api().get(`/api/v1/user/${staf.id}`).set(bearer(staf.token)).expect(200);
    });

    test("error: 422 query/id salah, 403 data orang lain", async () => {
        await api().get("/api/v1/user?sortBy=password").set(bearer(staf.token)).expect(422);
        await api().get("/api/v1/user/abc").set(bearer(staf.token)).expect(422);
        await api().get(`/api/v1/user/${lain.id}`).set(bearer(staf.token)).expect(403);
    });

    test("pencarian q benar-benar menyaring", async () => {
        const res = await api().get("/api/v1/user?q=Lain").set(bearer(staf.token)).expect(200);
        expect(res.body.data.map((u: any) => u.nama)).toEqual(["Lain"]);
    });

    test("POST: tersimpan, password di-hash; duplikat 409; kosong 422", async () => {
        const res = await api().post("/api/v1/user").set(bearer(staf.token)).send(userBaru).expect(201);
        const diDb = await db(E.User).findOne({ where: { id: res.body.data.id }, select: { id: true, password: true } });
        expect(diDb!.password).not.toBe(userBaru.password);
        await api().post("/api/v1/user").set(bearer(staf.token)).send(userBaru).expect(409);
        await api().post("/api/v1/user").set(bearer(staf.token)).send({}).expect(422);
    });

    test("POST menyimpan status yang dikirim", async () => {
        const res = await api().post("/api/v1/user").set(bearer(staf.token)).send({ ...userBaru, status: "nonaktif" }).expect(201);
        expect((await cari(res.body.data.id))!.status).toBe("nonaktif");
    });

    test("PUT sendiri berhasil; orang lain 403 dan data tidak berubah", async () => {
        await api().put(`/api/v1/user/${staf.id}`).set(bearer(staf.token)).send(userBaru).expect(200);
        expect((await cari(staf.id))!.nama).toBe("Budi");
        await api().put(`/api/v1/user/${lain.id}`).set(bearer(staf.token)).send(userBaru).expect(403);
        expect((await cari(lain.id))!.nama).toBe("Lain");
    });

    test("PUT dengan nama milik user lain -> 409", async () => {
        await api().put(`/api/v1/user/${staf.id}`).set(bearer(staf.token)).send({ ...userBaru, nama: "Lain" }).expect(409);
    });

    test("PATCH /me: berubah; field terlarang 422; body kosong 422", async () => {
        await api().patch("/api/v1/user/me").set(bearer(staf.token)).send({ nama: "Baru" }).expect(200);
        expect((await cari(staf.id))!.nama).toBe("Baru");
        await api().patch("/api/v1/user/me").set(bearer(staf.token)).send({ email: "x@y.com" }).expect(422);
        await api().patch("/api/v1/user/me").set(bearer(staf.token)).send({}).expect(422);
    });

    test("PATCH /:id sendiri berhasil; kosong 422; id lain 403", async () => {
        await api().patch(`/api/v1/user/${staf.id}`).set(bearer(staf.token)).send({ nama: "Baru" }).expect(200);
        await api().patch(`/api/v1/user/${staf.id}`).set(bearer(staf.token)).send({}).expect(422);
        await api().patch("/api/v1/user/99999").set(bearer(staf.token)).send({ nama: "Baru" }).expect(403);
    });

    test("PATCH /:id milik orang lain -> 403 (sama seperti PUT)", async () => {
        await api().patch(`/api/v1/user/${lain.id}`).set(bearer(staf.token)).send({ nama: "Diubah" }).expect(403);
    });

    test("DELETE: terhapus, lalu 404", async () => {
        await api().delete(`/api/v1/user/${lain.id}`).set(bearer(staf.token)).expect(204);
        expect(await cari(lain.id)).toBeNull();
        await api().delete(`/api/v1/user/${lain.id}`).set(bearer(staf.token)).expect(404);
    });
});
