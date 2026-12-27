import {Tables} from "../entities";

export { MentorService } from "./mentor.services";
import { AppDataSource } from "../config/database.config";
import { MentorService } from "./mentor.services";

export const mentorService = new MentorService(AppDataSource.getRepository(Tables));