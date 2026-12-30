import { AppDataSource } from "../config/database.config";
import { OrderItems } from "../entities";

export class OrderItemsRepository {
    private repo = AppDataSource.getRepository(OrderItems);

    async findAll() {
        return this.repo.find();
    }

    async findById(id: string) {
        return this.repo.findOneBy({ id });
    }

    async save(data: Partial<OrderItems>) {
        return this.repo.save(this.repo.create(data));
    }

    async delete(id: string) {
        return this.repo.delete(id);
    }
}
