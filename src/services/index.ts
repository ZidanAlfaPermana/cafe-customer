import { Categories, MenuLikes, Menus, OrderItems, Orders, Tables, User } from "../entities";
import { AppDataSource } from "../config/database.config";
import { TablesService } from "./tables.services";
import { UserService } from "./user.service";
import { CategoriesService } from "./categories.service";
import { MenusService } from "./menus.service";
import { OrdersService } from "./orders.service";
import { OrderItemsService } from "./order-items.service";
import { LikesService } from "./likes.service";

export const tablesService = new TablesService(AppDataSource.getRepository(Tables));
export const userService = new UserService(AppDataSource.getRepository(User));
export const categoriesService = new CategoriesService(AppDataSource.getRepository(Categories));
export const menusService = new MenusService(
    AppDataSource.getRepository(Menus),
    AppDataSource.getRepository(MenuLikes),
);
export const ordersService = new OrdersService(
    AppDataSource.getRepository(Orders),
    AppDataSource.getRepository(Menus),
    AppDataSource.getRepository(Tables),
);
export const orderItemsService = new OrderItemsService(AppDataSource.getRepository(OrderItems));
export const likesService = new LikesService(
    AppDataSource.getRepository(MenuLikes),
    AppDataSource.getRepository(Menus),
    AppDataSource.getRepository(Tables),
);