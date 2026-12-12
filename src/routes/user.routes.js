import {
  getUserByUsernameController,
  updatePreferencesController,
  updateProfileController,
  changeEmailController,
  changePasswordController,
  gainXpController,
  getUserStatsController,
} from "../controllers/user.controller.js";
import {
  deletePushTokenController,
  registerPushTokenController,
} from "../controllers/push-token.controller.js";

export default async function userRoutes(app) {
  app.get("/by-username/:username", getUserByUsernameController);
  app.get(
    "/by-username/:username/stats",
    { config: { public: true } },
    getUserStatsController,
  );
  app.patch("/me", updateProfileController);
  app.post("/me/xp", gainXpController);
  app.patch("/me/preferences", updatePreferencesController);
  app.patch("/me/email", changeEmailController);
  app.patch("/me/password", changePasswordController);
  app.post("/me/push-tokens", registerPushTokenController);
  app.delete("/me/push-tokens", deletePushTokenController);
}