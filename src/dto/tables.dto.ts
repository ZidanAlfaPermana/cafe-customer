import { IsBoolean, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";

export class TablesDto {
    @IsString({ message: "Nama meja harus berupa teks" })
    @IsNotEmpty({ message: "Nama meja wajib diisi" })
    @MinLength(2, { message: "Nama meja minimal 2 karakter" })
    name!: string;

    @IsString({ message: "QR token harus berupa teks" })
    @IsNotEmpty({ message: "QR token wajib diisi" })
    qr_token!: string;

    @IsOptional()
    @IsBoolean({ message: "is_active harus berupa boolean" })
    is_active?: boolean;
}