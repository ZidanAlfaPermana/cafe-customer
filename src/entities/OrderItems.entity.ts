import { randomUUID } from "crypto";
import {
    BeforeInsert, Check, Column, Entity, JoinColumn, ManyToOne, PrimaryColumn,
} from "typeorm";
import { Orders } from "./Orders.entity";
import { Menus } from "./Menus.entity";

@Entity("order_items")
@Check("order_items_unit_price_check", `"unit_price" >= 0`)
@Check("order_items_qty_check", `"qty" > 0`)
@Check("order_items_subtotal_check", `"subtotal" >= 0`)
export class OrderItems {
    @PrimaryColumn({ type: "uuid", primaryKeyConstraintName: "order_items_pkey" })
    id!: string;

    @Column({ name: "order_id", type: "uuid" })
    orderId!: string;

    @ManyToOne(() => Orders, (order) => order.items, { nullable: false, onDelete: "CASCADE" })
    @JoinColumn({ name: "order_id", foreignKeyConstraintName: "order_items_order_id_fkey" })
    order?: Orders;

    @Column({ name: "menu_id", type: "uuid" })
    menuId!: string;

    @ManyToOne(() => Menus, { nullable: false })
    @JoinColumn({ name: "menu_id", foreignKeyConstraintName: "order_items_menu_id_fkey" })
    menu?: Menus;

    @Column({ name: "menu_name_snapshot", type: "varchar", length: 100 })
    menuNameSnapshot!: string;

    @Column({ name: "unit_price", type: "integer" })
    unitPrice!: number;

    @Column({ type: "integer" })
    qty!: number;

    @Column({ type: "integer" })
    subtotal!: number;

    @Column({ type: "varchar", length: 150, nullable: true })
    note!: string | null;

    @BeforeInsert()
    buatId() {
        this.id ??= randomUUID();
    }
}