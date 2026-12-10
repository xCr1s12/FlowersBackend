import {
  countReceivedLikesController,
  createLikeController,
  deleteLikeController,
  deleteUserLikeController,
  getUserLikeStatusController,
} from "../controllers/like.controller.js";

export default async function likeRoutes(app) {
  app.post("/", createLikeController);
  app.delete("/users/:id", deleteUserLikeController);
  app.delete("/:id", deleteLikeController);
  app.get("/me/received/count", countReceivedLikesController);
  app.get("/users/:id", getUserLikeStatusController);
}
