import { randomUUID } from "crypto";
import {
    BeforeInsert, Column, Entity, PrimaryColumn, Unique, UpdateDateColumn,
} from "typeorm";

@Entity("tables")
@Unique("tables_qr_token_key", ["qr_token"])
export class Tables {
    @PrimaryColumn({ type: "uuid", primaryKeyConstraintName: "tables_pkey" })
    id!: string;

    @Column({ type: "varchar", length: 100 })
    name!: string;

    @Column({ type: "varchar", length: 100 })
    qr_token!: string;

    @Column({ type: "boolean", default: false, nullable: true })
    is_active?: boolean;

    @UpdateDateColumn({ type: "timestamp", nullable: true })
    updated_at!: Date;

    @BeforeInsert()
    buatId() {
        this.id ??= randomUUID();
    }
}