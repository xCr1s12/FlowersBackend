import {
  cancelFriendshipRequestController,
  countFriendsController,
  createFriendshipController,
  deleteFriendshipController,
  listFriendsController,
  listPendingFriendshipsController,
  updateFriendshipStatusController,
} from "../controllers/friendship.controller.js";

const friendshipRateLimit = {
  config: {
    rateLimit: {
      max: 30,
      timeWindow: 60_000,
    },
  },
};

export default async function friendshipRoutes(app) {
  app.post("/", friendshipRateLimit, createFriendshipController);
  app.get("/", friendshipRateLimit, listPendingFriendshipsController);
  app.get("/:userId/friends", friendshipRateLimit, listFriendsController);
  app.get("/:userId/friends/count", friendshipRateLimit, countFriendsController);
  app.patch("/:id/status", friendshipRateLimit, updateFriendshipStatusController);
  app.delete("/:id/request", friendshipRateLimit, cancelFriendshipRequestController);
  app.delete("/:id", friendshipRateLimit, deleteFriendshipController);
}
