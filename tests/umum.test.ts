import jwt from "jsonwebtoken";
import { AppDataSource } from "../src/config/database.config";
import { api, bearer, buatStaff, siapkanDatabase, UUID_KOSONG } from "./helpers/db";

siapkanDatabase();

const TERLINDUNG: [("get" | "post" | "put" | "patch" | "delete"), string][] = [
    ["get", "/user"], ["get", "/user/me"], ["patch", "/user/me"], ["get", "/user/1"], ["post", "/user"],
    ["put", "/user/1"], ["patch", "/user/1"], ["delete", "/user/1"],
    ["post", "/tables"], ["put", `/tables/${UUID_KOSONG}`], ["delete", `/tables/${UUID_KOSONG}`],
    ["post", "/categories"], ["put", `/categories/${UUID_KOSONG}`], ["delete", `/categories/${UUID_KOSONG}`],
    ["post", "/menus"], ["put", `/menus/${UUID_KOSONG}`], ["delete", `/menus/${UUID_KOSONG}`],
    ["get", "/orders"], ["patch", `/orders/${UUID_KOSONG}/status`], ["delete", `/orders/${UUID_KOSONG}`],
    ["get", "/order-items"], ["get", `/order-items/${UUID_KOSONG}`], ["get", "/test/crash"],
];

test.each(TERLINDUNG)("%s %s tanpa token -> 401", async (method, url) => {
    await api()[method](`/api/v1${url}`).expect(401);
});

test("token rusak dan token kedaluwarsa ditolak dengan kode yang tepat", async () => {
    const rusak = await api().get("/api/v1/user/me").set(bearer("abc")).expect(401);
    expect(rusak.body.error.kode).toBe("INVALID_TOKEN");

    const basi = jwt.sign({ id: 1, exp: 1 }, process.env.JWT_SECRET!);
    const res = await api().get("/api/v1/user/me").set(bearer(basi)).expect(401);
    expect(res.body.error.kode).toBe("TOKEN_EXPIRED");
});

test("health dan readiness", async () => {
    await api().get("/api/v1/health").expect(200);
    await api().get("/api/v1/health/ready").expect(200);

    const spy = jest.spyOn(AppDataSource, "query").mockRejectedValueOnce(new Error("db mati"));
    await api().get("/api/v1/health/ready").expect(503);
    spy.mockRestore();
});

test("error umum: 404, JSON rusak, body terlalu besar, crash", async () => {
    await api().get("/api/v1/tidak-ada").expect(404);
    await api().post("/api/v1/login").set("Content-Type", "application/json").send("{rusak").expect(400);
    await api().post("/api/v1/login").send({ email: "a".repeat(1_100_000) }).expect(413);
    const { token } = await buatStaff();
    const res = await api().get("/api/v1/test/crash").set(bearer(token)).expect(500);
    expect(res.body.error.pesan).toBe("Terjadi kesalahan di server");
});
