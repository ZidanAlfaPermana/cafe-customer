import {Tables, User} from "../entities";
import { TablesService } from "./tables.services";
import { AppDataSource } from "../config/database.config";
import { UserService } from "./user.service";

export const tablesService = new TablesService(AppDataSource.getRepository(Tables));

export const userService = new UserService(AppDataSource.getRepository(User));