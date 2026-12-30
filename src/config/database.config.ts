import "reflect-metadata";
import { DataSource } from "typeorm";
import { config } from "./env.config";
import * as entities from "../entities";
import path from "path";

export const AppDataSource = new DataSource({
    type: "postgres",
    host: config.db.host,
    port: config.db.port,
    username: config.db.user,
    password: config.db.password,
    database: config.db.name,
    synchronize: false,
    logging: config.app.env === "development",
    entities: Object.values(entities),
    migrations: [path.join(__dirname, "..", "migrations", "*.{ts,js}")],
});