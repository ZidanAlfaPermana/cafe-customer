import { IsBoolean, IsBooleanString, IsIn, IsInt, IsOptional, IsString, IsUUID, Length, Max, MaxLength, Min } from "class-validator";
import { ListQueryDto } from "./common.dto";
import { Trim } from "./decorators/transform";

export const SORT_MENUS = ["name", "price", "isAvailable", "createdAt", "popular", "terjual"] as const;

export class ListMenusQueryDto extends ListQueryDto {
    @IsOptional()
    @IsIn(SORT_MENUS, { message: `sortBy harus salah satu dari: ${SORT_MENUS.join(", ")}` })
    sortBy: (typeof SORT_MENUS)[number] = "createdAt";

    @IsOptional()
    @IsBooleanString({ message: "isAvailable harus true atau false" })
    isAvailable?: string;

    @IsOptional()
    @IsUUID("all", { message: "categoryId harus berupa uuid" })
    categoryId?: string;
}

export class MenusDto {
    @Trim()
    @IsString({ message: "Nama menu harus berupa teks" })
    @Length(2, 100, { message: "Nama menu 2 sampai 100 karakter" })
    name!: string;

    @IsOptional()
    @IsString({ message: "Deskripsi harus berupa teks" })
    @MaxLength(1000, { message: "Deskripsi maksimal 1000 karakter" })
    description?: string;

    @IsInt({ message: "Harga harus berupa bilangan bulat" })
    @Min(0, { message: "Harga tidak boleh negatif" })
    @Max(100_000_000, { message: "Harga terlalu besar" })
    price!: number;

    @IsOptional()
    @IsBoolean({ message: "isAvailable harus berupa boolean" })
    isAvailable?: boolean;

    @IsOptional()
    @IsUUID("all", { message: "categoryId harus berupa uuid" })
    categoryId?: string | null;
}
