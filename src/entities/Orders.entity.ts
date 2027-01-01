import { randomUUID } from "crypto";
import {
    BeforeInsert, Check, Column, CreateDateColumn, Entity, Index,
    JoinColumn, ManyToOne, OneToMany, PrimaryColumn, Unique,
} from "typeorm";
import { Tables } from "./Tables.entity";
import { OrderItems } from "./OrderItems.entity";

export type PaymentMethod = "CASH" | "QRIS";
export type OrderStatus =
    | "WAITING_PAYMENT" | "PAID" | "PREPARING" | "COMPLETED" | "EXPIRED" | "CANCELED";

@Entity("orders")
@Unique("orders_idempotency_key_key", ["idempotencyKey"])
@Check("orders_total_amount_check", `"total_amount" >= 0`)
@Index("idx_orders_status_expires", ["status", "expiresAt"])
@Index("idx_orders_table_status", ["tableId", "status"])
export class Orders {
    @PrimaryColumn({ type: "uuid", primaryKeyConstraintName: "orders_pkey" })
    id!: string;

    @Column({ name: "order_code", type: "varchar", length: 16 })
    orderCode!: string;

    @Column({ name: "table_id", type: "uuid" })
    tableId!: string;

    @ManyToOne(() => Tables, { nullable: false })
    @JoinColumn({ name: "table_id", foreignKeyConstraintName: "orders_table_id_fkey" })
    table?: Tables;

    @Column({ name: "customer_name", type: "varchar" })
    customerName!: string;

    @Column({ name: "customer_note", type: "text", nullable: true })
    customerNote!: string | null;

    @Column({ name: "session_id", type: "uuid" })
    sessionId!: string;

    @Column({ name: "idempotency_key", type: "uuid" })
    idempotencyKey!: string;

    @Column({ name: "payment_method", type: "varchar", length: 20 })
    paymentMethod!: PaymentMethod;

    @Column({ type: "varchar", length: 30 })
    status!: OrderStatus;

    @Column({ name: "total_amount", type: "integer" })
    totalAmount!: number;

    @Column({ name: "expires_at", type: "timestamp", nullable: true })
    expiresAt!: Date | null;

    @Column({ name: "paid_at", type: "timestamp", nullable: true })
    paidAt!: Date | null;

    @Column({ name: "finished_at", type: "timestamp", nullable: true })
    finishedAt!: Date | null;

    @Column({ name: "confirmed_by", type: "uuid", nullable: true })
    confirmedBy!: string | null;

    @CreateDateColumn({ name: "created_at", type: "timestamp", nullable: true })
    createdAt!: Date;

    @OneToMany(() => OrderItems, (item) => item.order, { cascade: ["insert"] })
    items?: OrderItems[];

    @BeforeInsert()
    buatId() {
        this.id ??= randomUUID();
    }
}