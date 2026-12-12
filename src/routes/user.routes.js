import {
  getUserByUsernameController,
  updatePreferencesController,
  updateProfileController,
  changeEmailController,
  changePasswordController,
  gainXpController,
} from "../controllers/user.controller.js";

export default async function userRoutes(app) {
  app.get("/by-username/:username", getUserByUsernameController);
  app.patch("/me", updateProfileController);
  app.post("/me/xp", gainXpController);
  app.patch("/me/preferences", updatePreferencesController);
  app.patch("/me/email", changeEmailController);
  app.patch("/me/password", changePasswordController);
}