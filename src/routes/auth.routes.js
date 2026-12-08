import { registerController, loginController } from "../controllers/user.controller.js";

export default async function authRoutes(app) {
  app.post("/register", registerController);
  app.post("/login", loginController);
}