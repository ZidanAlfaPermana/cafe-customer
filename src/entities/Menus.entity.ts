import { randomUUID } from "crypto";
import {
    BeforeInsert, Check, Column, CreateDateColumn, Entity, Index,
    JoinColumn, ManyToOne, PrimaryColumn,
} from "typeorm";
import { Categories } from "./Categories.entity";

@Entity("menus")
@Check("menus_price_check", `"price" >= 0`)
export class Menus {
    @PrimaryColumn({ type: "uuid", primaryKeyConstraintName: "menus_pkey" })
    id!: string;

    @Column({ type: "varchar", length: 100 })
    name!: string;

    @Column({ type: "integer" })
    price!: number;

    @Column({ name: "is_available", type: "boolean", default: false, nullable: true })
    isAvailable!: boolean;

    @Column({ type: "text", nullable: true })
    description!: string | null;

    @Column({ name: "image_url", type: "text", nullable: true })
    imageUrl!: string | null;

    @CreateDateColumn({ name: "created_at", type: "timestamp", nullable: true })
    createdAt!: Date;

    @Index("idx_menus_category_id")
    @Column({ name: "category_id", type: "uuid", nullable: true })
    categoryId!: string | null;

    @ManyToOne(() => Categories, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "category_id", foreignKeyConstraintName: "menus_category_id_fkey" })
    category?: Categories | null;

    @BeforeInsert()
    buatId() {
        this.id ??= randomUUID();
    }
}