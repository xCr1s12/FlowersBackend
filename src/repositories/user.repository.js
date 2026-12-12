import { User } from "../models/user.model.js";
import { createBaseRepository } from "./base.repository.js";
import { XP_PER_LEVEL } from "../utils/progress.js";

// repositorio base con todas las funciones basicas
const base = createBaseRepository(User);

export const UserRepository = {
  create: base.create,
  findById: base.findById,
  findOne: base.findOne,

  findNotificationPreferencesById(id) {
    return User.findById(id)
      .select("preferences.notificationsEnabled")
      .lean();
  },

  // Funciones propias del User
  findByUid(authUid) {
    return User.findOne({ authUid }).lean();
  },

  findByAuthUidWithPassword(authUid) {
    return User.findOne({ authUid }).select("+passwordHash").lean();
  },

  // busqueda por usernameLower
  findByUsername(usernameLower) {
    return User.findOne({ usernameLower })
      .select("-passwordHash -email -terms")
      .lean();
  },

  findPublicStatsByUsername(usernameLower) {
    return User.findOne({ usernameLower })
      .select("_id username profileDescription avatarId progress")
      .lean();
  },

  // Busqueda de identificador (email o username)
  findByIdentifier(identifier) {
    const value = identifier.trim().toLowerCase();
    return User.findOne({
      $or: [{ usernameLower: value }, { email: value }],
    })
      .select("+passwordHash")
      .lean();
  },

  // busqueda de existencias de usuario o email
  existsByUsername(usernameLower) {
    return User.exists({ usernameLower });
  },

  existsByEmail(email) {
    return User.exists({ email });
  },
  // Parche con $set (perfil y preferencias)
  updateByAuthUid(authUid, patch, { session = null } = {}) {
    const options = { new: true, runValidators: true };
    if (session) options.session = session;
    return User.findOneAndUpdate({ authUid }, { $set: patch }, options).lean();
  },

  // Incremento atómico de XP
  addXp(authUid, amount, { session = null } = {}) {
    const options = { returnDocument: "after", updatePipeline: true };
    if (session) options.session = session;
    return User.findOneAndUpdate(
      { authUid },
      [
        {
          $set: {
            "progress.xpTotal": {
              $add: [{ $ifNull: ["$progress.xpTotal", 0] }, amount],
            },
            "progress.level": {
              $add: [
                {
                  $floor: {
                    $divide: [
                      {
                        $add: [
                          { $ifNull: ["$progress.xpTotal", 0] },
                          amount,
                        ],
                      },
                      XP_PER_LEVEL,
                    ],
                  },
                },
                1,
              ],
            },
          },
        },
      ],
      options,
    ).lean();
  },
};
