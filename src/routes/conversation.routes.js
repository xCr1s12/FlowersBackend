import {
  createConversationController,
  clearConversationController,
  listConversationMessagesController,
} from "../controllers/conversation.controller.js";

export default async function conversationRoutes(app) {
  app.post("/", createConversationController);
  app.get("/:id/messages", listConversationMessagesController);
  app.delete("/:id", clearConversationController);
}
