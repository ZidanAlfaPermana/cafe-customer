import { randomUUID } from "crypto";
import { BeforeInsert, Column, CreateDateColumn, Entity, PrimaryColumn, Unique } from "typeorm";

@Entity("categories")
@Unique("categories_name_key", ["name"])
export class Categories {
    @PrimaryColumn({ type: "uuid", primaryKeyConstraintName: "categories_pkey" })
    id!: string;

    @Column({ type: "varchar", length: 50 })
    name!: string;

    @Column({ name: "sort_order", type: "integer", default: 0 })
    sortOrder!: number;

    @Column({ name: "is_active", type: "boolean", default: true })
    isActive!: boolean;

    @CreateDateColumn({ name: "created_at", type: "timestamp", nullable: true })
    createdAt!: Date;

    @BeforeInsert()
    buatId() {
        this.id ??= randomUUID();
    }
}