import express from "express";
import UserController from "../controllers/UserController.js";
// import UploadMiddleware from "../middleware/UploadMiddleware.js";

const userRoute = express.Router();
const userInstance = new UserController();
// const uploadInstance = new UploadMiddleware();
// const upI = uploadInstance.upload("users");

userRoute.get('/', userInstance.index);
userRoute.get("/profile", userInstance.getProfile);
userRoute.get("/verify-admin", userInstance.verifyAdmin)
userRoute.get("/:id", userInstance.show);
// If you want to enable file upload middleware, implement UploadMiddleware and
// uncomment the import/initialization above. For now call the controller directly
// to avoid ReferenceError when the upload middleware is not present.
userRoute.post("/", userInstance.store);
userRoute.put("/update/:id", userInstance.update);
userRoute.delete("/:id", userInstance.destroy);
export default userRoute;