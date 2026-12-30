import {
    IsBoolean,
    IsBooleanString,
    IsIn,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    MinLength
} from "class-validator";
import {ListQueryDto} from "./common.dto";
import {Trim} from "./decorators/transform";

export const SORT_TABLES = ["name", "is_active", "updated_at"] as const;
export class TablesDto {
    @IsString({ message: "Nama meja harus berupa teks" })
    @IsNotEmpty({ message: "Nama meja wajib diisi" })
    @MinLength(2, { message: "Nama meja minimal 2 karakter" })
    @MaxLength(30, { message: "Nama meja maksimal 30 karakter" })
    name!: string;

    @IsString({ message: "QR token harus berupa teks" })
    @IsNotEmpty({ message: "QR token wajib diisi" })
    @MaxLength(64, { message: "QR token maksimal 64 karakter" })
    qr_token!: string;

    @IsOptional()
    @IsBoolean({ message: "is_active harus berupa boolean" })
    is_active?: boolean;
}

export class ListTablesQueryDto extends ListQueryDto {
    @IsOptional()
    @IsIn(SORT_TABLES, {
        message: `sortBy harus salah satu dari: ${SORT_TABLES.join(", ")}`,
    })
    sortBy: (typeof SORT_TABLES)[number] = "updated_at";

    @IsOptional()
    @Trim()
    @MaxLength(100, { message: "status aktif maksimal 100 kata"})
    @IsBooleanString({
        message: `status aktif harus salah satu dari: true atau false`,
    })
    isActive?: string;
}