import { Router } from "express";
import { UserController } from "./../controllers";
import {ValidationMiddleware, AuthMiddleware, RoleMiddleware} from "../middlewares";
import {ListUserQueryDto, UserDto, UpdateProfilDto} from "../dto/user.dto";
import {IdParamDto} from "../dto/common.dto";

const router = Router();

router.get("/", AuthMiddleware.authGuard, ValidationMiddleware.validasi(ListUserQueryDto, "query"), UserController.getSemuaUser);
router.get("/me", AuthMiddleware.authGuard, UserController.getProfilSaya);
router.patch("/me", AuthMiddleware.authGuard, ValidationMiddleware.validasi(UpdateProfilDto), UserController.updateProfileSaya);
router.get("/:id", AuthMiddleware.authGuard, ValidationMiddleware.validasi(IdParamDto, "params"), UserController.getUserById);
router.post("/", AuthMiddleware.authGuard, ValidationMiddleware.validasi(UserDto), UserController.buatUser);
router.put("/:id", AuthMiddleware.authGuard, ValidationMiddleware.validasi(IdParamDto, "params"), ValidationMiddleware.validasi(UserDto), UserController.updateUser);
router.patch("/:id", AuthMiddleware.authGuard, ValidationMiddleware.validasi(IdParamDto, "params"), ValidationMiddleware.validasi(UpdateProfilDto), UserController.updateProfileUser);
router.delete("/:id", AuthMiddleware.authGuard, ValidationMiddleware.validasi(IdParamDto, "params"), UserController.hapusUser);

export default router;