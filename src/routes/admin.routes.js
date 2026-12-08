import { createFlowerController } from "../controllers/flower.controller.js";

export default async function adminRoutes(app) {
  app.post(
    "/flowers",
    { preHandler: app.requireAdmin },
    createFlowerController,
  );
}
