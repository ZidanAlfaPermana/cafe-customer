import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("tables")
export class Tables {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ type: "text" })
    name!: string;

    @Column({ type: "text" })
    qr_token!: string;

    @Column({ default: true })
    is_active?: boolean;

    @CreateDateColumn()
    updated_at!: Date;
}