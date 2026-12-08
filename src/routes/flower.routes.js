import {
  getFlowerController,
  listFlowersController,
} from "../controllers/flower.controller.js";

export default async function flowerRoutes(app) {
  app.get("/", listFlowersController);
  app.get("/:slug", getFlowerController);
}
