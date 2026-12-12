import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app.js";
import { Conversation } from "../src/models/conversation.model.js";
import { User } from "../src/models/user.model.js";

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

function authorization(user) {
  return { authorization: `Bearer ${app.jwt.sign({ authUid: user.authUid })}` };
}

async function createConversation(userIds) {
  const participantIds = userIds.map((userId) => userId.toString()).sort();
  return Conversation.create({
    participantIds,
    participants: participantIds.map((userId) => ({
      userId,
      deletedBeforeTimestamp: null,
    })),
    participantKey: participantIds.join("_"),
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
  await Promise.all([Conversation.deleteMany({}), User.deleteMany({})]);
});

afterAll(async () => {
  await app?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

describe("conversation listing", () => {
  it("lists only the authenticated user's conversations with pagination", async () => {
    const user = await createUser("owner");
    const firstContact = await createUser("first-contact");
    const secondContact = await createUser("second-contact");
    const unrelatedUser = await createUser("unrelated");
    const unrelatedContact = await createUser("unrelated-contact");
    const first = await createConversation([user._id, firstContact._id]);
    const second = await createConversation([user._id, secondContact._id]);
    await createConversation([unrelatedUser._id, unrelatedContact._id]);

    const response = await app.inject({
      method: "GET",
      url: "/conversations?limit=1",
      headers: authorization(user),
    });

    expect(response.statusCode).toBe(200);
    const result = response.json();
    expect(result.conversations).toHaveLength(1);
    expect([first._id.toString(), second._id.toString()]).toContain(
      result.conversations[0]._id,
    );
    expect(result).toMatchObject({ page: 1, limit: 1, hasMore: true });
  });

  it("requires authentication", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/conversations",
    });

    expect(response.statusCode).toBe(401);
  });
});
