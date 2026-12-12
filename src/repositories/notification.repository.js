import { Notification } from "../models/notification.model.js";

export const notificationRepository = {
  create(data) {
    return Notification.create(data).then((notification) => notification.toJSON());
  },
};
