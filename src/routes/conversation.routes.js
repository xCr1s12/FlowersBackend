import {
  createConversationController,
  clearConversationController,
  listConversationsController,
  listConversationMessagesController,
} from "../controllers/conversation.controller.js";

export default async function conversationRoutes(app) {
  app.get("/", listConversationsController);
  app.post("/", createConversationController);
  app.get("/:id/messages", listConversationMessagesController);
  app.delete("/:id", clearConversationController);
}
