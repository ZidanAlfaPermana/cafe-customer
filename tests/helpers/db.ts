import { randomUUID } from "crypto";
import request from "supertest";
import { app } from "../../src/app";
import { AppDataSource } from "../../src/config/database.config";
import * as E from "../../src/entities";
import { hashPassword } from "../../src/utils/password";

export const api = () => request(app);
export const db = <T extends object>(entity: new () => T) => AppDataSource.getRepository(entity);
export const UUID_KOSONG = "00000000-0000-4000-8000-000000000000";
export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export function siapkanDatabase() {
    beforeAll(async () => {
        await AppDataSource.initialize();
    });
    beforeEach(async () => {
        await AppDataSource.dropDatabase();
        await AppDataSource.runMigrations();
    });
    afterAll(async () => {
        await AppDataSource.destroy();
    });
}

export async function buatStaff(email = "staf@kafe.com", nama = "Staf") {
    const user = await db(E.User).save({ nama, email, password: await hashPassword("rahasia123") });
    const res = await api().post("/api/v1/login").send({ email, password: "rahasia123" }).expect(200);
    return { id: user.id, token: res.body.data.accessToken as string, cookie: res.headers["set-cookie"] as unknown as string[] };
}

export async function buatData() {
    const table = await db(E.Tables).save(db(E.Tables).create({ name: "Meja 1", qr_token: "qr-1", is_active: true }));
    const category = await db(E.Categories).save(db(E.Categories).create({ name: "Kopi" }));
    const menu = await db(E.Menus).save(db(E.Menus).create({ name: "Latte", price: 20000, isAvailable: true, categoryId: category.id }));
    return { table, category, menu };
}

export const bodyOrder = (tableId: string, menuId: string, extra: object = {}) => ({
    tableId,
    idempotencyKey: randomUUID(),
    paymentMethod: "CASH",
    customerName: "Andi",
    items: [{ menuId, qty: 2 }],
    ...extra,
});
