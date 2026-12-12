import Fastify from "fastify";
import rateLimit from "@fastify/rate-limit";
import registerAuthMiddleware, { registerErrorHandler } from "./middlewares/middleware.js";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import keepsakeRoutes from "./routes/keepsake.routes.js";
import flowerRoutes from "./routes/flower.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import likeRoutes from "./routes/like.routes.js";
import friendshipRoutes from "./routes/friendship.routes.js";
import conversationRoutes from "./routes/conversation.routes.js";
import messageRoutes from "./routes/message.routes.js";
import notificationRoutes from "./routes/notification.routes.js";
import { tooManyRequests } from "./utils/errors.js";

export function createApp() {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("Falta configurar la variable de entorno JWT_SECRET");
  }

  const app = Fastify({
    logger: process.env.NODE_ENV === "production"
      ? true
      : { transport: { target: "pino-pretty" } },
  });

  registerAuthMiddleware(app, jwtSecret);
  registerErrorHandler(app);
  app.register(rateLimit, {
    global: false,
    keyGenerator: (request) => request.authUser?._id?.toString() ?? request.ip,
    errorResponseBuilder: () =>
      tooManyRequests(
        "Has enviado demasiadas solicitudes. Inténtalo de nuevo más tarde.",
      ),
  });

  app.get("/health", { config: { public: true } }, async () => ({ status: "ok" }));
  app.register(authRoutes, { prefix: "/auth" });
  app.register(userRoutes, { prefix: "/users" });
  app.register(keepsakeRoutes, { prefix: "/keepsakes" });
  app.register(flowerRoutes, { prefix: "/flowers" });
  app.register(adminRoutes, { prefix: "/admin" });
  app.register(likeRoutes, { prefix: "/likes" });
  app.register(friendshipRoutes, { prefix: "/friendships" });
  app.register(conversationRoutes, { prefix: "/conversations" });
  app.register(messageRoutes, { prefix: "/messages" });
  app.register(notificationRoutes, { prefix: "/notifications" });

  return app;
}

export default createApp;