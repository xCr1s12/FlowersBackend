import { keepsakeController } from "../controllers/keepsake.controller.js";

export default async function keepsakeRoutes(app) {
  app.post("/florist", keepsakeController.createFromFlorist);
  app.post("/", { preHandler: app.authenticate }, keepsakeController.create);
  app.post("/claim", { preHandler: app.authenticate }, keepsakeController.claim);
  app.get("/", { preHandler: app.authenticate }, keepsakeController.list);
  app.get("/:id", { preHandler: app.authenticate }, keepsakeController.getOne);
  app.patch(
    "/:id/location",
    { preHandler: app.authenticate },
    keepsakeController.move,
  );
  app.post(
    "/:id/plant",
    { preHandler: app.authenticate },
    keepsakeController.plant,
  );
  app.delete(
    "/:id/plant",
    { preHandler: app.authenticate },
    keepsakeController.unplant,
  );
  app.get(
    "/:id/planted",
    { preHandler: app.authenticate },
    keepsakeController.isPlanted,
  );
  app.patch(
    "/:id/favorite",
    { preHandler: app.authenticate },
    keepsakeController.setFavorite,
  );
  app.delete("/:id", { preHandler: app.authenticate }, keepsakeController.remove);
}