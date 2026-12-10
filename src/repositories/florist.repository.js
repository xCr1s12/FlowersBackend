import { Florist } from "../models/florist.model.js";

export const FloristRepository = {
  create(data) {
    return Florist.create(data).then((florist) => florist.toJSON());
  },

  findByUid(authUid) {
    return Florist.findOne({ authUid }).lean();
  },

  findByName(nameLower) {
    return Florist.findOne({ nameLower }).lean();
  },

  findByNameWithPassword(nameLower) {
    return Florist.findOne({ nameLower }).select("+passwordHash").lean();
  },

  existsByName(nameLower) {
    return Florist.exists({ nameLower });
  },
};
