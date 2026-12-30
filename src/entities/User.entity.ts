import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
} from "typeorm";

export type StatusUser = "aktif" | "nonaktif" | "suspended";

@Entity("user")   // nama tabel di database
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", length: 100 })
    nama!: string;

    @Column({ type: "varchar", length: 100, unique: true })
    email!: string;

    @Column({ type: "enum", enum: ["aktif", "nonaktif", "suspended"], default: "aktif" })
    status!: StatusUser;

    @Column({ type: "varchar", select: false })
    password!: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}