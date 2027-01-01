import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOrderFinishedAt1798761600000 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE orders ADD COLUMN finished_at TIMESTAMP`);
        await queryRunner.query(`
            UPDATE orders SET finished_at = COALESCE(paid_at, expires_at, created_at)
            WHERE status IN ('COMPLETED', 'EXPIRED', 'CANCELED')
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE orders DROP COLUMN finished_at`);
    }
}
