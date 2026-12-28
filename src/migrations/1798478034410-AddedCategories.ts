import { MigrationInterface, QueryRunner } from "typeorm";

export class AddedCategories1798478034410 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE categories (
                id UUID PRIMARY KEY,
                name VARCHAR(50) UNIQUE NOT NULL,
                sort_order INTEGER NOT NULL DEFAULT 0, -- urutan tampil tab menu (misal Kopi, Non-Kopi, Makanan)
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT NOW()
            );
        `);

        await queryRunner.query(`
            ALTER TABLE menus
            ADD COLUMN category_id UUID REFERENCES categories(id) ON DELETE SET NULL;
        `);

        await queryRunner.query(`
            CREATE INDEX idx_menus_category_id ON menus(category_id);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS idx_menus_category_id;`);

        await queryRunner.query(`
            ALTER TABLE menus
            DROP COLUMN IF EXISTS category_id;
        `);

        await queryRunner.query(`DROP TABLE IF EXISTS categories;`);
    }

}
