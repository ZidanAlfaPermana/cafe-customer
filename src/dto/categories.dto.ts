import { IsBoolean, IsBooleanString, IsIn, IsInt, IsOptional, IsString, Length } from "class-validator";
import { ListQueryDto } from "./common.dto";
import { Trim } from "./decorators/transform";

export const SORT_CATEGORIES = ["name", "sortOrder", "isActive", "createdAt"] as const;

export class ListCategoriesQueryDto extends ListQueryDto {
    @IsOptional()
    @IsIn(SORT_CATEGORIES, { message: `sortBy harus salah satu dari: ${SORT_CATEGORIES.join(", ")}` })
    sortBy: (typeof SORT_CATEGORIES)[number] = "sortOrder";

    @IsOptional()
    @IsBooleanString({ message: "isActive harus true atau false" })
    isActive?: string;
}

export class CategoriesDto {
    @Trim()
    @IsString({ message: "Nama kategori harus berupa teks" })
    @Length(2, 50, { message: "Nama kategori 2 sampai 50 karakter" })
    name!: string;

    @IsOptional()
    @IsInt({ message: "sortOrder harus berupa bilangan bulat" })
    sortOrder?: number;

    @IsOptional()
    @IsBoolean({ message: "isActive harus berupa boolean" })
    isActive?: boolean;
}
