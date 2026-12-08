import { registerController, loginController } from "../controllers/user.controller.js";

export default async function authRoutes(app) {
  app.post("/register", { config: { public: true } }, registerController);
  app.post("/login", { config: { public: true } }, loginController);
}