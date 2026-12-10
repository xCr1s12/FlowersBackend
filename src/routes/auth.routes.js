import { registerController, loginController } from "../controllers/user.controller.js";
import { registerFloristController, loginFloristController } from "../controllers/florist.controller.js";

export default async function authRoutes(app) {
  app.post("/register", { config: { public: true } }, registerController);
  app.post("/login", { config: { public: true } }, loginController);
  app.post("/florist/register", { config: { public: true } }, registerFloristController);
  app.post("/florist/login", { config: { public: true } }, loginFloristController);
}