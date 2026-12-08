import {
  getUserByUsernameController,
  updatePreferencesController,
  updateProfileController,
  changeEmailController,
  changePasswordController,
} from "../controllers/user.controller.js";

export default async function userRoutes(app) {

  app.addHook("onRequest", app.authenticate);

  app.get("/by-username/:username", getUserByUsernameController);
  app.patch("/me", updateProfileController);
  app.patch("/me/preferences", updatePreferencesController);
  app.patch("/me/email", changeEmailController);
  app.patch("/me/password", changePasswordController);
}