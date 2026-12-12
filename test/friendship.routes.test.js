import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app.js";
import { Friendship } from "../src/models/friendship.model.js";
import { Notification } from "../src/models/notification.model.js";
import { User } from "../src/models/user.model.js";
import { notificationRepository } from "../src/repositories/notification.repository.js";
import { cancelFriendshipRequest } from "../src/services/friendship.service.js";

let mongo;
let app;

async function createUser(username) {
  return User.create({
    authUid: randomUUID(),
    username,
    passwordHash: "test-password-hash",
    terms: { version: "test", acceptedAt: new Date() },
  });
}

function tokenFor(user) {
  return app.jwt.sign({ authUid: user.authUid });
}

function authorization(user) {
  return { authorization: `Bearer ${tokenFor(user)}` };
}

async function createFriendship(requesterId, recipientId, status, blockedBy) {
  return Friendship.create({
    requesterId,
    recipientId,
    status,
    ...(blockedBy ? { blockedBy } : {}),
  });
}

async function createFriendRequestNotification(recipientId, friendshipId) {
  return Notification.create({
    scope: "user",
    recipientId,
    type: "friend_request",
    title: "Nueva solicitud de amistad",
    body: "Recibiste una solicitud de amistad.",
    metadata: { friendshipId: friendshipId.toString() },
  });
}

beforeAll(async () => {
  process.env.JWT_SECRET = "test-jwt-secret";
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
  app.log.level = "silent";
  await app.ready();
});

beforeEach(async () => {
  vi.restoreAllMocks();
  await Promise.all([
    Friendship.deleteMany({}),
    Notification.deleteMany({}),
    User.deleteMany({}),
  ]);
});

afterAll(async () => {
  await app?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

describe("friendship requests", () => {
  it("allows the requester to cancel and removes its notification", async () => {
    const requester = await createUser("requester");
    const recipient = await createUser("recipient");
    const friendship = await createFriendship(
      requester._id,
      recipient._id,
      "pending",
    );
    await createFriendRequestNotification(recipient._id, friendship._id);

    const response = await app.inject({
      method: "DELETE",
      url: `/friendships/${friendship._id}/request`,
      headers: authorization(requester),
    });

    expect(response.statusCode).toBe(204);
    expect(await Friendship.countDocuments({ _id: friendship._id })).toBe(0);
    expect(
      await Notification.countDocuments({
        "metadata.friendshipId": friendship._id.toString(),
      }),
    ).toBe(0);
  });

  it("logs notification cleanup failures without failing cancellation", async () => {
    const requester = await createUser("requester");
    const recipient = await createUser("recipient");
    const friendship = await createFriendship(
      requester._id,
      recipient._id,
      "pending",
    );
    const logger = { error: vi.fn() };
    vi.spyOn(notificationRepository, "deleteByFriendshipId")
      .mockRejectedValue(new Error("notification store unavailable"));

    await expect(
      cancelFriendshipRequest(
        friendship._id.toString(),
        requester._id.toString(),
        { logger },
      ),
    ).resolves.toBeUndefined();
    expect(logger.error).toHaveBeenCalledOnce();
  });

  it("rejects cancellation by the recipient", async () => {
    const requester = await createUser("requester");
    const recipient = await createUser("recipient");
    const friendship = await createFriendship(
      requester._id,
      recipient._id,
      "pending",
    );

    const response = await app.inject({
      method: "DELETE",
      url: `/friendships/${friendship._id}/request`,
      headers: authorization(recipient),
    });

    expect(response.statusCode).toBe(403);
    expect(response.json().error.message).toMatch(/Solo quien envió/);
  });

  it("hides a request from a nonparticipant", async () => {
    const requester = await createUser("requester");
    const recipient = await createUser("recipient");
    const thirdParty = await createUser("thirdparty");
    const friendship = await createFriendship(
      requester._id,
      recipient._id,
      "pending",
    );

    const response = await app.inject({
      method: "DELETE",
      url: `/friendships/${friendship._id}/request`,
      headers: authorization(thirdParty),
    });

    expect(response.statusCode).toBe(404);
  });

  it("returns conflict when the request is no longer pending", async () => {
    const requester = await createUser("requester");
    const recipient = await createUser("recipient");
    const friendship = await createFriendship(
      requester._id,
      recipient._id,
      "accepted",
    );

    const response = await app.inject({
      method: "DELETE",
      url: `/friendships/${friendship._id}/request`,
      headers: authorization(requester),
    });

    expect(response.statusCode).toBe(409);
    expect(response.json().error.message).toBe(
      "La solicitud de amistad cambió; vuelve a intentarlo",
    );
  });

  it("returns 404 when cancelling the same request twice", async () => {
    const requester = await createUser("requester");
    const recipient = await createUser("recipient");
    const friendship = await createFriendship(
      requester._id,
      recipient._id,
      "pending",
    );

    const first = await app.inject({
      method: "DELETE",
      url: `/friendships/${friendship._id}/request`,
      headers: authorization(requester),
    });
    const second = await app.inject({
      method: "DELETE",
      url: `/friendships/${friendship._id}/request`,
      headers: authorization(requester),
    });

    expect(first.statusCode).toBe(204);
    expect(second.statusCode).toBe(404);
  });

  it("allows only the blocker to delete a blocked relationship", async () => {
    const blocker = await createUser("blocker");
    const blocked = await createUser("blocked");
    const friendship = await createFriendship(
      blocker._id,
      blocked._id,
      "blocked",
      blocker._id,
    );

    const blockedResponse = await app.inject({
      method: "DELETE",
      url: `/friendships/${friendship._id}`,
      headers: authorization(blocked),
    });
    const blockerResponse = await app.inject({
      method: "DELETE",
      url: `/friendships/${friendship._id}`,
      headers: authorization(blocker),
    });

    expect(blockedResponse.statusCode).toBe(403);
    expect(blockerResponse.statusCode).toBe(204);
  });

  it("does not allow deleting a legacy blocked relationship without blockedBy", async () => {
    const blocker = await createUser("blocker");
    const blocked = await createUser("blocked");
    const pairKey = [blocker._id.toString(), blocked._id.toString()]
      .sort()
      .join("_");
    const inserted = await Friendship.collection.insertOne({
      requesterId: blocker._id,
      recipientId: blocked._id,
      pairKey,
      status: "blocked",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const response = await app.inject({
      method: "DELETE",
      url: `/friendships/${inserted.insertedId}`,
      headers: authorization(blocked),
    });

    expect(response.statusCode).toBe(403);
  });

  it("allows cancellation and acceptance to race without both succeeding", async () => {
    const requester = await createUser("requester");
    const recipient = await createUser("recipient");
    const friendship = await createFriendship(
      requester._id,
      recipient._id,
      "pending",
    );
    await createFriendRequestNotification(recipient._id, friendship._id);

    const [cancelResponse, acceptResponse] = await Promise.all([
      app.inject({
        method: "DELETE",
        url: `/friendships/${friendship._id}/request`,
        headers: authorization(requester),
      }),
      app.inject({
        method: "PATCH",
        url: `/friendships/${friendship._id}/status`,
        headers: authorization(recipient),
        payload: { status: "accepted" },
      }),
    ]);

    expect(
      (cancelResponse.statusCode === 204 &&
        [404, 409].includes(acceptResponse.statusCode)) ||
      (cancelResponse.statusCode === 409 && acceptResponse.statusCode === 200),
    ).toBe(true);
    const storedFriendship = await Friendship.findById(friendship._id).lean();
    expect(
      storedFriendship === null || storedFriendship.status === "accepted",
    ).toBe(true);
    expect(
      await Notification.countDocuments({
        "metadata.friendshipId": friendship._id.toString(),
      }),
    ).toBe(0);
  });

  it("keeps deleting accepted friendships for either participant", async () => {
    const requester = await createUser("requester");
    const recipient = await createUser("recipient");
    const friendship = await createFriendship(
      requester._id,
      recipient._id,
      "accepted",
    );

    const response = await app.inject({
      method: "DELETE",
      url: `/friendships/${friendship._id}`,
      headers: authorization(recipient),
    });

    expect(response.statusCode).toBe(204);
  });

  it("stores the blocker when changing a relationship to blocked", async () => {
    const requester = await createUser("requester");
    const recipient = await createUser("recipient");
    const friendship = await createFriendship(
      requester._id,
      recipient._id,
      "pending",
    );

    const response = await app.inject({
      method: "PATCH",
      url: `/friendships/${friendship._id}/status`,
      headers: authorization(requester),
      payload: { status: "blocked" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().blockedBy).toBe(requester._id.toString());
  });
});

describe("friendship listing", () => {
  it("lists pending requests by direction", async () => {
    const user = await createUser("user");
    const sentTo = await createUser("sentto");
    const receivedFrom = await createUser("receivedfrom");
    const acceptedFriend = await createUser("acceptedfriend");
    await createFriendship(user._id, sentTo._id, "pending");
    await createFriendship(receivedFrom._id, user._id, "pending");
    await createFriendship(user._id, acceptedFriend._id, "accepted");

    const sent = await app.inject({
      method: "GET",
      url: "/friendships?status=pending&direction=sent",
      headers: authorization(user),
    });
    const received = await app.inject({
      method: "GET",
      url: "/friendships?status=pending&direction=received",
      headers: authorization(user),
    });

    expect(sent.statusCode).toBe(200);
    expect(sent.json()).toHaveLength(1);
    expect(received.statusCode).toBe(200);
    expect(received.json()).toHaveLength(1);
  });

  it("counts and paginates accepted friends with a public summary", async () => {
    const target = await createUser("target");
    const viewer = await createUser("viewer");
    const friends = await Promise.all(
      Array.from({ length: 18 }, (_, index) => createUser(`friend${index}`)),
    );
    await Promise.all(
      friends.map((friend, index) =>
        createFriendship(
          index % 2 === 0 ? target._id : friend._id,
          index % 2 === 0 ? friend._id : target._id,
          "accepted",
        ),
      ),
    );
    await createFriendship(target._id, viewer._id, "pending");

    const countResponse = await app.inject({
      method: "GET",
      url: `/friendships/${target._id}/friends/count`,
      headers: authorization(viewer),
    });
    const firstPage = await app.inject({
      method: "GET",
      url: `/friendships/${target._id}/friends?limit=15`,
      headers: authorization(viewer),
    });
    const secondPage = await app.inject({
      method: "GET",
      url: `/friendships/${target._id}/friends?page=2&limit=15`,
      headers: authorization(viewer),
    });

    expect(countResponse.statusCode).toBe(200);
    expect(countResponse.json()).toEqual({ count: 18 });
    expect(firstPage.statusCode).toBe(200);
    expect(firstPage.json().friends).toHaveLength(15);
    expect(firstPage.json().page).toBe(1);
    expect(firstPage.json().limit).toBe(15);
    expect(firstPage.json().hasMore).toBe(true);
    expect(Object.keys(firstPage.json().friends[0]).sort()).toEqual([
      "avatarId",
      "userId",
      "username",
    ]);
    expect(secondPage.json().friends).toHaveLength(3);
    expect(secondPage.json().hasMore).toBe(false);
  });

  it.each(["viewer", "target"])(
    "hides friends and counts when the relationship is blocked by %s",
    async (blocker) => {
      const viewer = await createUser("viewer");
      const target = await createUser("target");
      await createFriendship(
        blocker === "viewer" ? viewer._id : target._id,
        blocker === "viewer" ? target._id : viewer._id,
        "blocked",
        blocker === "viewer" ? viewer._id : target._id,
      );

      const listResponse = await app.inject({
        method: "GET",
        url: `/friendships/${target._id}/friends`,
        headers: authorization(viewer),
      });
      const countResponse = await app.inject({
        method: "GET",
        url: `/friendships/${target._id}/friends/count`,
        headers: authorization(viewer),
      });

      expect(listResponse.statusCode).toBe(404);
      expect(countResponse.statusCode).toBe(404);
      expect(listResponse.json().error.message).toBe(
        countResponse.json().error.message,
      );
    },
  );

  it("rejects invalid IDs and pagination values", async () => {
    const viewer = await createUser("viewer");
    const invalidId = await app.inject({
      method: "GET",
      url: "/friendships/not-an-id/friends",
      headers: authorization(viewer),
    });
    const invalidFriendshipId = await app.inject({
      method: "DELETE",
      url: "/friendships/not-an-id/request",
      headers: authorization(viewer),
    });
    const excessiveLimit = await app.inject({
      method: "GET",
      url: `/friendships/${viewer._id}/friends?limit=56`,
      headers: authorization(viewer),
    });

    expect(invalidId.statusCode).toBe(422);
    expect(invalidFriendshipId.statusCode).toBe(422);
    expect(excessiveLimit.statusCode).toBe(422);
  });

  it("returns 404 for a profile that does not exist", async () => {
    const viewer = await createUser("viewer");
    const missingUserId = new mongoose.Types.ObjectId();

    const response = await app.inject({
      method: "GET",
      url: `/friendships/${missingUserId}/friends/count`,
      headers: authorization(viewer),
    });

    expect(response.statusCode).toBe(404);
  });

  it("requires authentication for friend queries", async () => {
    const response = await app.inject({
      method: "GET",
      url: `/friendships/${new mongoose.Types.ObjectId()}/friends`,
    });

    expect(response.statusCode).toBe(401);
  });

  it("applies the per-user rate limit to both friends GET endpoints", async () => {
    for (const endpoint of ["friends", "friends/count"]) {
      const viewer = await createUser(`rate${randomUUID().slice(0, 8)}`);
      const target = await createUser(`target${randomUUID().slice(0, 8)}`);
      const headers = authorization(viewer);
      let lastResponse;
      for (let requestIndex = 0; requestIndex < 31; requestIndex += 1) {
        lastResponse = await app.inject({
          method: "GET",
          url: `/friendships/${target._id}/${endpoint}`,
          headers,
        });
      }

      expect(lastResponse.statusCode).toBe(429);
      expect(lastResponse.json().error.message).toMatch(/demasiadas solicitudes/i);
    }
  });
});
