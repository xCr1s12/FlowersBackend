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
import { Like } from "../src/models/like.model.js";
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

beforeAll(async () => {
  process.env.JWT_SECRET = "test-jwt-secret";
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp();
  app.log.level = "silent";
  await app.ready();
});

beforeEach(async () => {
  await Promise.all([Like.deleteMany({}), User.deleteMany({})]);
});

afterAll(async () => {
  await app?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

describe("like ranking", () => {
  it("allows reading the ranking without authentication", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/likes/ranking",
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual([]);
  });

  it("allows reading a user's ranking position without authentication", async () => {
    const user = await createUser("ranking-user");
    const response = await app.inject({
      method: "GET",
      url: `/likes/ranking/${user._id}`,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      userId: user._id.toString(),
      username: user.username,
      position: null,
      count: 0,
    });
  });

  it("continues to require authentication for like actions", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/likes",
      payload: {},
    });

    expect(response.statusCode).toBe(401);
  });
});
