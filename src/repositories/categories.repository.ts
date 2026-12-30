import { AppDataSource } from "../config/database.config";
import { Categories } from "../entities";

export class CategoriesRepository {
    private repo = AppDataSource.getRepository(Categories);

    async findAll() {
        return this.repo.find();
    }

    async findById(id: string) {
        return this.repo.findOneBy({ id });
    }

    async save(data: Partial<Categories>) {
        return this.repo.save(this.repo.create(data));
    }

    async delete(id: string) {
        return this.repo.delete(id);
    }
}
