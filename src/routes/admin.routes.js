import {
  createGlobalPushNotificationController,
  createNotificationController,
} from "../controllers/notification.controller.js";
import { createFlowerController } from "../controllers/flower.controller.js";

export default async function adminRoutes(app) {
  app.post(
    "/flowers",
    { preHandler: app.requireAdmin },
    createFlowerController,
  );
  app.post(
    "/notifications",
    { preHandler: app.requireAdmin },
    createNotificationController,
  );
  app.post(
    "/notifications/global-push",
    { preHandler: app.requireAdmin },
    createGlobalPushNotificationController,
  );
}
