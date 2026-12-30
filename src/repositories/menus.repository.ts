import { AppDataSource } from "../config/database.config";
import { Menus } from "../entities";

export class MenusRepository {
    private repo = AppDataSource.getRepository(Menus);

    async findAll() {
        return this.repo.find();
    }

    async findById(id: string) {
        return this.repo.findOneBy({ id });
    }

    async save(data: Partial<Menus>) {
        return this.repo.save(this.repo.create(data));
    }

    async delete(id: string) {
        return this.repo.delete(id);
    }
}
