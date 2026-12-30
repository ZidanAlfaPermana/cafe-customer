import { IsIn, IsOptional, IsUUID } from "class-validator";
import { ListQueryDto } from "./common.dto";

export const SORT_ORDER_ITEMS = ["menuNameSnapshot", "qty", "unitPrice", "subtotal"] as const;

export class ListOrderItemsQueryDto extends ListQueryDto {
    @IsOptional()
    @IsIn(SORT_ORDER_ITEMS, { message: `sortBy harus salah satu dari: ${SORT_ORDER_ITEMS.join(", ")}` })
    sortBy: (typeof SORT_ORDER_ITEMS)[number] = "menuNameSnapshot";

    @IsOptional()
    @IsUUID("all", { message: "orderId harus berupa uuid" })
    orderId?: string;
}
