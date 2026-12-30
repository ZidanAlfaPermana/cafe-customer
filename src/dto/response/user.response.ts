import { Expose } from "class-transformer";

export class UserResponseDto {
    @Expose() id!: number;
    @Expose() nama!: string;
    @Expose() email!: string;
    @Expose() status!: string;
    @Expose() created_at!: Date;
    // password TIDAK diberi @Expose, jadi tidak pernah ikut keluar
}