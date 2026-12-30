import { MigrationInterface, QueryRunner } from "typeorm";

export class FirstMigration1798381195266 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "user"
            (
                "id" SERIAL PRIMARY KEY,
                "nama" varchar(100) NOT NULL,
                "email" varchar(100) UNIQUE NOT NULL,
                "status" varchar DEFAULT 'aktif',
                "created_at" TIMESTAMP DEFAULT now(),
                "updated_at" TIMESTAMP DEFAULT now()
            )
        `);

        await queryRunner.query(`
            CREATE TABLE tables (
                id UUID PRIMARY KEY,
                name VARCHAR(30) NOT NULL,
                qr_token VARCHAR(64) UNIQUE NOT NULL,
                is_active BOOLEAN DEFAULT FALSE,
                updated_at TIMESTAMP DEFAULT NOW()
            );
        `);
        await queryRunner.query(`
            CREATE TABLE menus (
               id UUID PRIMARY KEY,
               name VARCHAR(100) NOT NULL,
               price INTEGER NOT NULL CHECK (price >= 0),
               is_available BOOLEAN DEFAULT FALSE,
               created_at TIMESTAMP DEFAULT NOW()
            );
        `);
        await queryRunner.query(`
            CREATE TABLE orders (
                id UUID PRIMARY KEY,
                order_code VARCHAR(16) NOT NULL,
                table_id UUID NOT NULL REFERENCES tables(id),
                session_id UUID NOT NULL,               -- dari cookie guest_session
                idempotency_key UUID UNIQUE NOT NULL,   -- cegah double order

                payment_method VARCHAR(20) NOT NULL,    -- 'CASH' | 'QRIS'
                status VARCHAR(30) NOT NULL,            -- 'WAITING_PAYMENT' | 'PAID' | 'PREPARING' | 'COMPLETED' | 'EXPIRED' | 'CANCELED'
                total_amount INTEGER NOT NULL CHECK (total_amount >= 0),

                expires_at TIMESTAMP,
                paid_at TIMESTAMP,
                confirmed_by INT,                      -- ID user kasir/admin yang konfirmasi lunas (jika CASH)
                created_at TIMESTAMP DEFAULT NOW()
            );
        `);
        await queryRunner.query(`
            CREATE INDEX idx_orders_status_expires ON orders(status, expires_at);
            CREATE INDEX idx_orders_table_status ON orders(table_id, status);
        `);
        await queryRunner.query(`
            CREATE TABLE order_items (
                id UUID PRIMARY KEY,
                order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
                menu_id UUID NOT NULL REFERENCES menus(id),
    
                menu_name_snapshot VARCHAR(100) NOT NULL,
                unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
                qty INTEGER NOT NULL CHECK (qty > 0),
                subtotal INTEGER NOT NULL CHECK (subtotal >= 0),
                note VARCHAR(150)
            );
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "order_items"`);
        await queryRunner.query(`DROP TABLE "orders"`);
        await queryRunner.query(`DROP TABLE "menus"`);
        await queryRunner.query(`DROP TABLE "tables"`);
        await queryRunner.query(`DROP TABLE "user"`);
    }

}
