import { Keepsake } from "../models/keepsake.model.js";
import { createBaseRepository } from "./base.repository.js";

const base = createBaseRepository(Keepsake);
const flowerAssetFields =
  "name imagePath imageUrl spritePath spriteUrl growthSpritePath growthSpriteUrl";

export const keepsakeRepository = {
  ...base,

  findMany(options = {}) {
    return base.findMany({
      ...options,
      populate: { path: "flowerId", select: flowerAssetFields },
    });
  },

  countOwnedByUser(userId) {
    return Keepsake.countDocuments({ userId });
  },

  findGardenForPublicPreview(userId) {
    return Keepsake.find({ userId, location: "garden" })
      .select("_id titleSnapshot placement.slot flowerId growthStage")
      .sort({ "placement.slot": 1 })
      .populate(
        "flowerId",
        "slug name accentColor imagePath spritePath growthSpritePath imageUrl spriteUrl growthSpriteUrl assetVersion imageResizeMode",
      )
      .lean();
  },

  claimByToken(token, { userId, uid }, { session = null } = {}) {
    const filter = {
      claimToken: token,
      userId: null,
      receivedAt: null,
      claimExpiresAt: { $gt: new Date() },
    };
    if (uid) filter["sender.uid"] = { $ne: uid };

    return Keepsake.findOneAndUpdate(
      filter,
      {
        $set: { userId, receivedAt: new Date() },
        $unset: { claimToken: "", claimExpiresAt: "" },
      },
      { new: true, session },
    ).lean();
  },

  findOwned(id, userId, { session = null } = {}) {
    return base.findOne(
      { _id: id, userId },
      {
        session,
        populate: { path: "flowerId", select: flowerAssetFields },
      },
    );
  },

  findByLocation(
    userId,
    location,
    { sort = { receivedAt: -1 }, session = null } = {},
  ) {
    return base.findMany({ filter: { userId, location }, sort, session });
  },

  findFavorites(userId, { session = null } = {}) {
    return base.findMany({
      filter: { userId, favorite: true },
      sort: { receivedAt: -1 },
      session,
    });
  },

  findBySlot(userId, slot, { session = null } = {}) {
    return base.findOne(
      { userId, location: "garden", "placement.slot": slot },
      { session },
    );
  },

  existsInLocation(id, userId, location, { session = null } = {}) {
    return Keepsake.exists({ _id: id, userId, location }).session(session);
  },

  findPendingBySender(senderUid, { session = null } = {}) {
    return base.findMany({
      filter: { "sender.uid": senderUid, receivedAt: null },
      sort: { createdAt: -1 },
      session,
    });
  },

  updateLocation(
    id,
    userId,
    { location, placement = null },
    { session = null } = {},
  ) {
    const update = placement
      ? { $set: { location, placement } }
      : { $set: { location }, $unset: { placement: "" } };

    return Keepsake.findOneAndUpdate({ _id: id, userId }, update, {
      new: true,
      session,
    }).lean();
  },

  setFavorite(id, userId, value, { session = null } = {}) {
    return Keepsake.findOneAndUpdate(
      { _id: id, userId },
      { $set: { favorite: value } },
      { new: true, session },
    ).lean();
  },

  incrementGrowthStage(id, userId, { session = null } = {}) {
    const filter = {
      _id: id,
      userId,
      $or: [
        { growthStage: { $lt: 8 } },
        { growthStage: { $exists: false } },
      ],
    };
    const options = { new: true, updatePipeline: true };
    if (session) options.session = session;

    return Keepsake.findOneAndUpdate(
      filter,
      [
        {
          $set: {
            growthStage: {
              $add: [{ $ifNull: ["$growthStage", 1] }, 1],
            },
          },
        },
      ],
      options,
    ).lean();
  },

  toggleFavorite(id, userId, { session = null } = {}) {
    return Keepsake.findOneAndUpdate(
      { _id: id, userId },
      [{ $set: { favorite: { $not: "$favorite" } } }],
      { new: true, session },
    ).lean();
  },

  deleteOwned(id, userId, { session = null } = {}) {
    return Keepsake.findOneAndDelete({ _id: id, userId }, { session }).lean();
  },

  deletePendingBySender(id, senderUid, { session = null } = {}) {
    return Keepsake.findOneAndDelete(
      { _id: id, "sender.uid": senderUid, userId: null, receivedAt: null },
      { session },
    ).lean();
  },
};