import { AppDataSource } from "../config/database.config";
import { Orders } from "../entities";

export class OrdersRepository {
    private repo = AppDataSource.getRepository(Orders);

    async findAll() {
        return this.repo.find();
    }

    async findById(id: string) {
        return this.repo.findOneBy({ id });
    }

    async save(data: Partial<Orders>) {
        return this.repo.save(this.repo.create(data));
    }

    async delete(id: string) {
        return this.repo.delete(id);
    }
}
