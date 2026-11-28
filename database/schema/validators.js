// Validadores $jsonSchema para cada colección.
// Se aplican dentro de MongoDB (se ven en la pestaña "Validation" de Compass).

export const userValidator = {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: [
        "username",
        "usernameLower",
        "email",
        "passwordHash",
        "level",
        "xp",
        "stats",
        "settings",
        "terms",
      ],
      properties: {
        username: {
          bsonType: "string",
          minLength: 3,
          maxLength: 20,
          description: "Nombre de usuario (3 a 20 caracteres) - Requerido.",
        },
        usernameLower: {
          bsonType: "string",
          description: "Nombre de usuario en minúsculas, único - Requerido.",
        },
        email: {
          bsonType: "string",
          pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
          maxLength: 254,
          description: "Correo electrónico válido, único - Requerido.",
        },
        emailVerified: {
          bsonType: "bool",
          description: "Indica si el correo fue confirmado - Opcional.",
        },
        passwordHash: {
          bsonType: "string",
          description: "Hash de la contraseña (nunca en texto plano) - Requerido.",
        },
        displayName: {
          bsonType: "string",
          maxLength: 16,
          description: "Nombre visible, máximo 16 caracteres - Opcional.",
        },
        bio: {
          bsonType: "string",
          maxLength: 60,
          description: "Frase de perfil, máximo 60 caracteres - Opcional.",
        },
        avatarId: {
          bsonType: "string",
          description: "Identificador del avatar elegido - Opcional.",
        },
        level: {
          bsonType: "int",
          minimum: 1,
          description: "Nivel del jugador, entero desde 1 - Requerido.",
        },
        xp: {
          bsonType: "int",
          minimum: 0,
          description: "Puntos de experiencia, entero desde 0 - Requerido.",
        },
        homeObsequioId: {
          bsonType: ["objectId", "null"],
          description: "Obsequio puesto en el Hogar, o null si la mesa está vacía.",
        },
        stats: {
          bsonType: "object",
          required: ["memories", "inGarden"],
          properties: {
            memories: {
              bsonType: "int",
              minimum: 0,
              description: "Cantidad de recuerdos (obsequios) - Requerido.",
            },
            inGarden: {
              bsonType: "int",
              minimum: 0,
              description: "Cantidad de flores plantadas - Requerido.",
            },
          },
          description: "Contadores del perfil - Requerido.",
        },
        settings: {
          bsonType: "object",
          required: ["notifications", "sounds", "ambientMusic", "language"],
          properties: {
            notifications: { bsonType: "bool", description: "Notificaciones activadas." },
            sounds: { bsonType: "bool", description: "Sonidos activados." },
            ambientMusic: { bsonType: "bool", description: "Música ambiente activada." },
            language: {
              enum: ["es", "en"],
              description: "Idioma: solo 'es' o 'en'.",
            },
          },
          description: "Ajustes de la app - Requerido.",
        },
        terms: {
          bsonType: "object",
          required: ["version", "acceptedAt"],
          properties: {
            acceptedAt: { bsonType: "date", description: "Fecha de aceptación." },
          },
          description: "Aceptación de términos y privacidad - Requerido.",
        },
        lastLoginAt: {
          bsonType: ["date", "null"],
          description: "Último inicio de sesión, o null - Opcional.",
        },
        createdAt: { bsonType: "date", description: "Fecha de creación." },
        updatedAt: { bsonType: "date", description: "Fecha de última modificación." },
      },
    },
  },
};

export const flowerValidator = {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["slug", "name", "imageUrl"],
      properties: {
        slug: {
          bsonType: "string",
          pattern: "^[a-z0-9]+(-[a-z0-9]+)*$",
          description: "Identificador en minúsculas sin tildes ni espacios - Requerido.",
        },
        name: {
          bsonType: "object",
          required: ["es", "en"],
          properties: {
            es: { bsonType: "string", description: "Nombre en español." },
            en: { bsonType: "string", description: "Nombre en inglés." },
          },
          description: "Nombre de la flor por idioma - Requerido.",
        },
        imageUrl: {
          bsonType: "string",
          description: "Ruta de la imagen de la flor - Requerido.",
        },
        badge: {
          bsonType: "string",
          description: "Insignia de tipo de la tarjeta - Opcional.",
        },
        order: {
          bsonType: "int",
          description: "Orden de aparición en el catálogo - Opcional.",
        },
        isActive: {
          bsonType: "bool",
          description: "Si la flor está disponible en el catálogo - Opcional.",
        },
        createdAt: { bsonType: "date", description: "Fecha de creación." },
        updatedAt: { bsonType: "date", description: "Fecha de última modificación." },
      },
    },
  },
};

export const obsequioValidator = {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["ownerId", "flower", "sender", "receivedAt", "isFavorite", "location"],
      properties: {
        ownerId: {
          bsonType: "objectId",
          description: "Usuario que tiene el obsequio - Requerido.",
        },
        flower: {
          bsonType: "object",
          required: ["flowerId", "slug", "name", "imageUrl"],
          properties: {
            flowerId: { bsonType: "objectId", description: "Referencia al catálogo." },
            slug: { bsonType: "string", description: "Slug de la flor." },
            name: {
              bsonType: "object",
              required: ["es", "en"],
              properties: {
                es: { bsonType: "string" },
                en: { bsonType: "string" },
              },
              description: "Nombre de la flor por idioma.",
            },
            imageUrl: { bsonType: "string", description: "Imagen de la flor." },
            badge: { bsonType: "string", description: "Insignia de tipo." },
          },
          description: "Copia embebida de la flor del catálogo - Requerido.",
        },
        message: {
          bsonType: "string",
          maxLength: 120,
          description: "Mensaje del reverso de la tarjeta, máximo 120 caracteres - Opcional.",
        },
        sender: {
          bsonType: "object",
          required: ["name"],
          properties: {
            uid: {
              bsonType: ["objectId", "null"],
              description: "Usuario remitente, o null.",
            },
            name: { bsonType: "string", description: "Nombre del remitente al enviar." },
            avatarId: { bsonType: "string", description: "Avatar del remitente al enviar." },
          },
          description: "Datos del remitente al momento del regalo - Requerido.",
        },
        receivedAt: {
          bsonType: "date",
          description: "Fecha de obtención del obsequio - Requerido.",
        },
        isFavorite: {
          bsonType: "bool",
          description: "Si está marcado como favorito - Requerido.",
        },
        location: {
          enum: ["inventory", "home", "garden"],
          description: "Dónde está: 'inventory', 'home' o 'garden' - Requerido.",
        },
        createdAt: { bsonType: "date", description: "Fecha de creación." },
        updatedAt: { bsonType: "date", description: "Fecha de última modificación." },
      },
    },
  },
};

export const gardenValidator = {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["ownerId", "slot", "obsequioId"],
      properties: {
        ownerId: {
          bsonType: "objectId",
          description: "Dueño del jardín - Requerido.",
        },
        slot: {
          bsonType: "int",
          minimum: 1,
          maximum: 12,
          description: "Casilla del jardín, entero de 1 a 12 - Requerido.",
        },
        obsequioId: {
          bsonType: "objectId",
          description: "Obsequio plantado en la casilla - Requerido.",
        },
        plantedAt: {
          bsonType: "date",
          description: "Fecha en que se plantó - Opcional.",
        },
        createdAt: { bsonType: "date", description: "Fecha de creación." },
        updatedAt: { bsonType: "date", description: "Fecha de última modificación." },
      },
    },
  },
};