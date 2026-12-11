import {
  createMessageController,
  deleteMessageController,
} from "../controllers/message.controller.js";

export default async function messageRoutes(app) {
  app.post("/", createMessageController);
  app.patch("/:id/deletion", deleteMessageController);
}
