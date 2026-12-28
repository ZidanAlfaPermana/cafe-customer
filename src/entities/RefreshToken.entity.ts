import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from "typeorm";
import { User } from "./User.entity";

@Entity("refresh_token")
export class RefreshToken {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar" })
    token!: string;

    @ManyToOne(() => User)
    user!: User;

    @Column({ type: "timestamp" })
    expiresAt!: Date;

    @CreateDateColumn()
    createdAt!: Date;
}