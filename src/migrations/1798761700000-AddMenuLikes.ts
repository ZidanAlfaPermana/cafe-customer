import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMenuLikes1798761700000 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE menu_likes (
                menu_id UUID NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
                session_id UUID NOT NULL,
                table_id UUID NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT now(),
                PRIMARY KEY (menu_id, session_id)   -- satu sesi hanya bisa suka sekali
            )
        `);
        await queryRunner.query(`CREATE INDEX idx_menu_likes_created ON menu_likes(created_at)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE menu_likes`);
    }
}
