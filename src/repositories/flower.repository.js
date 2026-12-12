import { Flower } from "../models/flowers.model.js";
import { createBaseRepository } from "./base.repository.js";

const base = createBaseRepository(Flower);

const publicFields = [
  "slug",
  "name",
  "accentColor",
  "imagePath",
  "spritePath",
  "growthSpritePath",
  "imageUrl",
  "spriteUrl",
  "growthSpriteUrl",
  "assetVersion",
  "imageResizeMode",
].join(" ");

export const flowerRepository = {
  create: base.create,

  findActive() {
    return Flower.find({ active: true })
      .select(publicFields)
      .sort({ nameLower: 1 })
      .lean();
  },

  findActiveBySlug(slug) {
    return Flower.findOne({ slug, active: true })
      .select(publicFields)
      .lean();
  },
};
