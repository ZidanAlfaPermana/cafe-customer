import {
    IsIn,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
    MinLength,
} from "class-validator";
import {ListQueryDto} from "./common.dto";
import {Trim} from "./decorators/transform";


const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MINIMAL_3_KARAKTER = /^\s*\S[\s\S]+\S\s*$/;
export const SORT_USER = ["nama", "status", "createdAt"] as const;
const STATUS_USER = ["aktif", "nonaktif", "suspended"] as const;

export class UserDto {
    @IsString({ message: "Nama wajib diisi, minimal 3 karakter" })
    @Matches(MINIMAL_3_KARAKTER, { message: "Nama wajib diisi, minimal 3 karakter" })
    @MaxLength(50)
    nama!: string;

    @IsString({ message: "Email wajib diisi dan formatnya harus valid (contoh: mentor@gmail.com)" })
    @Matches(EMAIL_REGEX, { message: "Email wajib diisi dan formatnya harus valid (contoh: mentor@gmail.com)" })
    email!: string;

    @IsIn(["aktif", "nonaktif", "suspended"], {
        message: "Status tidak valid. harus berisi aktif, nonaktif, atau suspended",
    })
    status!: "aktif" | "nonaktif" | "suspended";

    @MinLength(8, { message: "Password minimal 8 karakter" })
    @IsString({ message: "Password harus diisi, tidak boleh kosong" })
    password!: string;
}

export class UpdateProfilDto {
    @IsOptional()
    @IsString({ message: "Nama harus berupa teks" })
    @MinLength(3, { message: "Nama minimal 3 karakter" })
    @MaxLength(50, { message: "Nama maksimal 100 karakter" })
    nama?: string;
}

export class ListUserQueryDto extends ListQueryDto {
    @IsOptional()
    @IsIn(SORT_USER, {
        message: `sortBy harus salah satu dari: ${SORT_USER.join(", ")}`,
    })
    sortBy: (typeof SORT_USER)[number] = "createdAt";

    @IsOptional()
    @Trim()
    @MaxLength(100, { message: "status maksimal 100 kata"})
    @IsIn(STATUS_USER, {
        message: `status harus salah satu dari: ${STATUS_USER.join(", ")}`,
    })
    status?: string;
}