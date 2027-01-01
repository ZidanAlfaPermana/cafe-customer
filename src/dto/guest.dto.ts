import { IsString, Length } from "class-validator";

export class GuestSessionDto {
    @IsString({ message: "qrToken wajib diisi" })
    @Length(1, 64, { message: "qrToken tidak valid" })
    qrToken!: string;
}
