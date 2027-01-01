import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { Menus } from "./Menus.entity";

@Entity("menu_likes")
export class MenuLikes {
    @PrimaryColumn({ name: "menu_id", type: "uuid", primaryKeyConstraintName: "menu_likes_pkey" })
    menuId!: string;

    @PrimaryColumn({ name: "session_id", type: "uuid", primaryKeyConstraintName: "menu_likes_pkey" })
    sessionId!: string;

    @ManyToOne(() => Menus, { nullable: false, onDelete: "CASCADE" })
    @JoinColumn({ name: "menu_id", foreignKeyConstraintName: "menu_likes_menu_id_fkey" })
    menu?: Menus;

    @Column({ name: "table_id", type: "uuid" })
    tableId!: string;

    @Index("idx_menu_likes_created")
    @CreateDateColumn({ name: "created_at", type: "timestamp" })
    createdAt!: Date;
}
