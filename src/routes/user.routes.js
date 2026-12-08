import {
  updateProfileController,
  changeEmailController,
  changePasswordController,
} from "../controllers/user.controller.js";

export default async function userRoutes(app) {
  // Todas las rutas de este plugin exigen JWT
  app.addHook("onRequest", app.authenticate);

  app.patch("/me", updateProfileController);
  app.patch("/me/email", changeEmailController);
  app.patch("/me/password", changePasswordController);
}