import {
  getFlowerController,
  listFlowersController,
} from "../controllers/flower.controller.js";

export default async function flowerRoutes(app) {
  app.get("/", { config: { public: true } }, listFlowersController);
  app.get("/:slug", { config: { public: true } }, getFlowerController);
}
