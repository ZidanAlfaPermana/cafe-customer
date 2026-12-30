import {MigrationInterface, QueryRunner, TableColumn} from "typeorm";

export class OrdersAndMenus1798626341455 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.addColumn(
            "orders",
            new TableColumn({
                name: "customer_name",
                type: "varchar",
                isNullable: false,
            })
        );
        await queryRunner.addColumn(
            "orders",
            new TableColumn({
                name: "customer_note",
                type: "text",
                isNullable: true,
            })
        );
        await queryRunner.addColumn(
            "menus",
            new TableColumn({
                name: "description",
                type: "text",
                isNullable: true,
            })
        );
        await queryRunner.addColumn(
            "menus",
            new TableColumn({
                name: "image_url",
                type: "text",
                isNullable: true,
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropColumn("orders", "customer_name");
        await queryRunner.dropColumn("orders", "customer_note");
        await queryRunner.dropColumn("menus", "description");
        await queryRunner.dropColumn("menus", "image_url");
    }

}
