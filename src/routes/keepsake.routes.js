import { keepsakeController } from "../controllers/keepsake.controller.js";

export default async function keepsakeRoutes(app) {
  app.post(
    "/florist",
    { preHandler: app.requireFloristKeepsakePermission },
    keepsakeController.createFromFlorist,
  );
  app.post("/", keepsakeController.create);
  app.post("/claim", keepsakeController.claim);
  app.get("/", keepsakeController.list);
  app.get("/:id", keepsakeController.getOne);
  app.patch("/:id/location", keepsakeController.move);
  app.patch("/:id/growth-stage", keepsakeController.increaseGrowthStage);
  app.post("/:id/plant", keepsakeController.plant);
  app.delete("/:id/plant", keepsakeController.unplant);
  app.get("/:id/planted", keepsakeController.isPlanted);
  app.patch("/:id/favorite", keepsakeController.setFavorite);
  app.delete("/:id", keepsakeController.remove);
}