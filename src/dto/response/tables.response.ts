// src/dto/response/mentor.response.ts
import { Expose } from "class-transformer";

export class TablesResponseDto {
    @Expose() id!: string;
    @Expose() name!: string;
    @Expose() is_active!: string;
    @Expose() updated_at!: Date;
}