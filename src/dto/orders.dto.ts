import type { OrderStatus } from "../entities/Orders.entity";
import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsInt, IsOptional, IsString, IsUUID, Length, Max, MaxLength, Min, ValidateNested } from "class-validator";
import { ListQueryDto } from "./common.dto";
import { Type } from "class-transformer";
import { Trim } from "./decorators/transform";

export const SORT_ORDERS = ["orderCode", "status", "paymentMethod", "totalAmount", "paidAt", "createdAt"] as const;

export class ListOrdersQueryDto extends ListQueryDto {
    @IsOptional()
    @IsIn(SORT_ORDERS, { message: `sortBy harus salah satu dari: ${SORT_ORDERS.join(", ")}` })
    sortBy: (typeof SORT_ORDERS)[number] = "createdAt";

    @IsOptional()
    @IsIn(["WAITING_CASH_PAYMENT", "WAITING_QRIS_PAYMENT", "PAID", "PREPARING", "COMPLETED", "EXPIRED"])
    status?: OrderStatus;

    @IsOptional()
    @IsUUID("all", { message: "tableId harus berupa uuid" })
    tableId?: string;
}

export class OrderItemDto {
    @IsUUID("all", { message: "menuId harus berupa uuid" })
    menuId!: string;

    @IsInt({ message: "qty harus berupa bilangan bulat" })
    @Min(1, { message: "qty minimal 1" })
    @Max(100, { message: "qty maksimal 100" })
    qty!: number;

    @IsOptional()
    @IsString({ message: "note harus berupa teks" })
    @MaxLength(150, { message: "note maksimal 150 karakter" })
    note?: string;
}

export class OrdersDto {
    @IsUUID("all", { message: "tableId harus berupa uuid" })
    tableId!: string;

    @IsUUID("all", { message: "idempotencyKey harus berupa uuid" })
    idempotencyKey!: string;

    @Trim()
    @IsString({ message: "customerName wajib diisi" })
    @Length(1, 100, { message: "customerName 1 sampai 100 karakter" })
    customerName!: string;

    @IsOptional()
    @IsString({ message: "customerNote harus berupa teks" })
    @MaxLength(500, { message: "customerNote maksimal 500 karakter" })
    customerNote?: string;

    @IsIn(["CASH", "QRIS"], { message: "paymentMethod harus CASH atau QRIS" })
    paymentMethod!: "CASH" | "QRIS";

    @IsArray({ message: "items harus berupa array" })
    @ArrayMinSize(1, { message: "items tidak boleh kosong" })
    @ArrayMaxSize(50, { message: "items maksimal 50" })
    @ValidateNested({ each: true })
    @Type(() => OrderItemDto)
    items!: OrderItemDto[];
}

export class StatusOrdersDto {
    @IsIn(["PAID", "PREPARING", "COMPLETED", "EXPIRED"], { message: "status tidak valid" })
    status!: OrderStatus;
}
