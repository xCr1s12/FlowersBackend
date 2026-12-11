import {
  createFriendshipController,
  deleteFriendshipController,
  updateFriendshipStatusController,
} from "../controllers/friendship.controller.js";

export default async function friendshipRoutes(app) {
  app.post("/", createFriendshipController);
  app.patch("/:id/status", updateFriendshipStatusController);
  app.delete("/:id", deleteFriendshipController);
}
