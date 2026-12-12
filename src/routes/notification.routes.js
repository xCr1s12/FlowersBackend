import {
  listNotificationsController,
  markAllNotificationsReadController,
  markNotificationReadController,
} from "../controllers/notification.controller.js";

export default async function notificationRoutes(app) {
  app.get("/", listNotificationsController);
  app.patch("/read-all", markAllNotificationsReadController);
  app.patch("/:id/read", markNotificationReadController);
}
