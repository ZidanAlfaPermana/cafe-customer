import { Expose } from "class-transformer";

export class TablesResponseDto {
    @Expose() id!: string;
    @Expose() name!: string;
    @Expose() is_active!: boolean;
    @Expose() updated_at!: Date;
}