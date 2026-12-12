# Base de datos NoSQL — Proyecto Flowers

## 1. Motor elegido y justificación

**Motor elegido:** MongoDB.

MongoDB fue elegido por su modelo documental y su flexibilidad para representar datos jerárquicos propios de la aplicación Flowers. Permite guardar dentro de cada recuerdo de `keepsakes` los datos necesarios de la colocación y del remitente, mientras mantiene las flores en su colección maestra y relaciona el recuerdo mediante `flowerId`.

El proyecto también mantiene datos reales en documentos JSON, tipos flexibles dentro de límites controlados y validación mediante esquemas Mongoose y `$jsonSchema`. Esto ofrece casi control total sobre la estructura y las restricciones de los datos, a la vez que permite evolucionar el modelo sin depender de tablas relacionales rígidas.

**Datos y consultas que justifican la elección:**

- El inventario de recuerdos se consulta por usuario, fecha de recepción, ubicación y estado de favorito.
- El detalle requiere resolver la flor referenciada y mostrar el remitente y el estado de ubicación del recuerdo.
- El jardín se representa con `location: "garden"` y `placement.slot` dentro del mismo documento `keepsakes`; no usa una colección independiente.
- Las agregaciones permiten agrupar recuerdos por flor y combinar los datos con el catálogo mediante `$lookup`.

**Comparación concreta con una base relacional:**

En una base relacional, el detalle del recuerdo exigiría relaciones y consultas con varias tablas o múltiples `JOIN` para combinar usuario, recuerdo, flor y remitente. En MongoDB, el remitente y la colocación se guardan embebidos en `keepsakes`, mientras que el catálogo de flores y la propiedad se mantienen mediante referencias.

---

## 2. Modelo de datos

### Colecciones principales

El modelo contiene al menos las siguientes colecciones:

| Colección | Propósito | Documento principal |
|---|---|---|
| `users` | Usuarios, perfil y configuración | Un usuario de la aplicación |
| `usernames` | Relación entre nombre de usuario normalizado y UID | Un nombre de usuario |
| `flowers` | Catálogo maestro de flores | Una flor disponible |
| `keepsakes` | Flores recibidas por un usuario | Un recuerdo con referencia a su flor |

### Ejemplo JSON por colección

#### `users`

```json
{
  "_id": "ObjectId",
  "authUid": "seed-user-01",
  "username": "lucia.rios",
  "usernameLower": "lucia.rios",
  "role": "user",
  "passwordHash": "<hash Argon2>",
  "email": "lucia.rios@example.com",
  "profileDescription": "Jardinero de demostración 1.",
  "avatarId": 1,
  "preferences": {
    "language": "es",
    "notificationsEnabled": true,
    "soundsEnabled": true,
    "ambienceEnabled": false
  },
  "progress": { "xpTotal": 0, "level": 1 },
  "terms": {
    "version": "1.2",
    "acceptedAt": "2026-01-01T12:00:00.000Z"
  },
  "createdAt": "2026-01-01T12:00:00.000Z",
  "updatedAt": "2026-01-01T12:00:00.000Z"
}
```

Las cuentas nuevas reciben `role: "user"` por defecto. Solo las cuentas con
`role: "admin"` pueden crear flores mediante `POST /admin/flowers`; el registro
público no permite asignar ese rol. Para promover una cuenta, un operador debe
actualizarla directamente en MongoDB, por ejemplo:

```js
db.users.updateOne(
  { authUid: "UID_DE_LA_CUENTA" },
  { $set: { role: "admin" } },
);
```

La versión vigente de los términos y la política de privacidad es la **1.2**, publicada en [FlowersApp — Términos y Política de Privacidad](https://flowersapp-terminos.vercel.app/). El backend registra esa versión y la fecha en que cada usuario la aceptó.

`_id` es un `ObjectId`. `usernameLower` se deriva del nombre normalizado y se
mantiene como índice único para búsquedas sin distinguir mayúsculas.

#### `usernames`

```json
{
  "_id": "lucia.rios",
  "uid": "seed-user-01",
  "createdAt": "2026-01-01T12:00:00.000Z"
}
```

#### `flowers`

```json
{
  "_id": "ObjectId",
  "slug": "rosa-roja",
  "name": "Rosa roja",
  "nameLower": "rosa roja",
  "accentColor": "#D94A64",
  "imagePath": "/images/flowers/rosa-roja.webp",
  "spritePath": "/images/flowers/rosa-roja-sprite.webp",
  "growthSpritePath": "/images/flowers/rosa-roja-growth-sprite.webp",
  "assetVersion": 1,
  "imageResizeMode": "contain",
  "active": true,
  "createdAt": "2026-01-01T12:00:00.000Z",
  "updatedAt": "2026-01-01T12:00:00.000Z"
}
```

#### `keepsakes`

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId",
  "flowerId": "ObjectId",
  "titleSnapshot": "Rosa roja",
  "message": "Que esta flor te recuerde cuánto te aprecio.",
  "sender": {
    "uid": "seed-sender-01",
    "displayName": "Remitente 1",
    "avatarId": 1,
    "avatarPath": null
  },
  "receivedAt": "2026-01-01T12:00:00.000Z",
  "favorite": true,
  "location": "garden",
  "placement": {
    "slot": 1,
    "placedAt": "2026-01-01T12:00:00.000Z"
  }
}
```

### Diagrama de colecciones y relaciones

```mermaid
flowchart LR
    U[users]
    N[usernames]
    F[flowers]
    K[keepsakes]

    U -->|authUid| N
    U -->|userId| K
    F -->|flowerId| K
```


---

## 3. Decisiones de modelado

### Datos embebidos

| Dato embebido | Motivo |
|---|---|
| `keepsake.sender` | Mantiene en el recuerdo los datos de remitente y avatar usados por la tarjeta. |
| `keepsake.placement` | Guarda el slot y la fecha de plantado junto al recuerdo; solo se usa en `home` y `garden`. |

### Datos referenciados

| Referencia | Motivo |
|---|---|
| `keepsake.userId -> users._id` | Cada recuerdo reclamado pertenece a un usuario; los recuerdos pendientes pueden tenerlo nulo. |
| `keepsake.flowerId -> flowers._id` | Relaciona el recuerdo con la flor del catálogo. |
| `usernames.uid -> users.authUid` | Permite resolver el usuario a partir del identificador de autenticación. |

**Justificación general:**

`flowers` es el catálogo maestro y `keepsakes` conserva la propiedad, estado y referencia al catálogo. La ubicación del recuerdo diferencia inventario, hogar y jardín; no hay una colección independiente de jardines.

---

## 4. Esquema y validación

Se aplican validadores `$jsonSchema` a las cuatro colecciones mediante `database/ensureSchemas.js`, invocado por la carga y por `database/applySchemas.js`.

- Esquemas: [database/schemas/](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/schemas)
- Aplicación de validadores: [database/ensureSchemas.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/ensureSchemas.js)
- Modelos Mongoose: [src/models/](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/src/models)
- Prueba de inserción inválida: [database/queries/09-insert-invalido.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/queries/09-insert-invalido.js)

Campos obligatorios, tipos y restricciones principales:

- `users`: UID de autenticación, nombre normalizado, hash, preferencias, progreso y aceptación de términos.
- `usernames`: nombre normalizado como `_id` y UID de autenticación.
- `flowers`: slug, nombre, color, rutas de recursos y estado activo.
- `keepsakes`: usuario y flor referenciados, título, remitente, fecha, favorito y ubicación.

### Evidencia de rechazo

Ejecutar:

```bash
npm run q:invalido
```

Captura del resultado:

![Inserciones inválidas rechazadas](./img/invalid-query.png)

Validaciones visuales disponibles:

![Validación de flores](./img/flowers-validation.png)

![Validación de usuarios](./img/users-validation.png)

![Validación de recuerdos](./img/keepsakes-validation.png)

**Campos clave probados:**

- `location` solo acepta `inventory`, `home` o `garden`; se rechaza el valor `balcon`.
- `receivedAt` debe almacenarse como fecha BSON y no como texto.
- `placement.slot` debe estar entre `1` y `8` cuando `location` es `garden`.
- Los usuarios tienen nombre de 3 a 25 caracteres y rol `user` o `admin`.

**Acciones MongoDB resultantes:**

- La inserción directa incompleta debe ser rechazada por el validador de MongoDB con el código 121.
- Si la inserción se acepta, el script la elimina y falla para señalar que falta aplicar el validador.

---

## 5. Datos de prueba

El script idempotente de [database/seed/seed.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/seed/seed.js) carga al menos 10 documentos en cada colección:

- 10 usuarios en `users` y sus relaciones de nombre en `usernames`.
- 10 flores en `flowers`.
- 10 recuerdos relacionados en `keepsakes`.

Cada documento de seed tiene un ID estable y se inserta o reemplaza por ese ID, de modo que repetir `npm run seed` no duplica el conjunto. Los registros ajenos a esos IDs no se eliminan. La contraseña predeterminada de las cuentas de demostración es `Flowers123!`; se puede cambiar con `SEED_DEMO_PASSWORD` en `.env`.

Capturas de carga:

![Carga general de datos](./img/Seed.png)

![Carga de flores](./img/Flowers-seed.png)

![Carga de usuarios](./img/user-seed.png)

![Carga de recuerdos](./img/keepsakes-seed.png)

![Carga de recuerdos ubicados en el jardín](./img/keepsake-garden-seed.png)
---

## 6. Consultas


| Pantalla | Operación | Script | Resultado/captura |
|---|---|---|---|
| Login | Buscar usuario y verificar el hash Argon2 | `npm run q:login` | ![Login](./img/login-query.png) |
| Registro | Crear cuenta de consulta y comprobar el índice único | `npm run q:register` | Ejecuta el script para ver el resultado |
| Inventario | Listar recuerdos del usuario y resolver sus flores | `npm run q:inventario` | ![Inventario](./img/inventario-query.png) |
| Detalle | Buscar un recuerdo y poblar su flor | `npm run q:detalle` | ![Detalle](./img/detalle-flor-query.png) |
| Favorito | Cambiar el favorito y restaurar el valor anterior | `npm run q:favorito` | ![Favorito](./img/favorito-query.png) |
| Jardín | Plantar un recuerdo temporalmente en un slot disponible | `npm run q:plantar` | Ejecuta el script para ver el resultado |
| Jardín | Retirar temporalmente un recuerdo del jardín | `npm run q:quitar` | ![Quitar del jardín](./img/quitar-flor-query.png) |
| Agregación | Agrupar recuerdos por flor y calcular favoritos | `npm run q:agregacion` | ![Agregación](./img/agregaciom-query.png) |
| Validación | Insertar un documento incompleto para comprobar el validador | `npm run q:invalido` | ![Inserciones inválidas rechazadas](./img/invalid-query.png) |
| Índices | Ejecutar `explain()` sobre el inventario | `npm run q:explain` | ![Explain antes y después](./img/explain-query.png) |

### Operaciones CRUD incluidas

- **Crear:** registro de demostración y plantado temporal de un recuerdo.
- **Leer:** login, inventario, detalle y consultas agregadas.
- **Actualizar:** favorito y ubicación; cada script restaura el valor previo.
- **Validar:** confirmar que el servidor rechaza documentos inválidos.

### Agregaciones

El script [database/queries/08-agregacion.js](/home/xcr1s/Escritorio/Visual%20Studio/FlowersBackend/database/queries/08-agregacion.js) incluye:

- `$match` y `$group` para contar recuerdos y favoritos por flor.
- `$lookup` a `flowers` para recuperar el nombre y slug del catálogo.

### Capturas disponibles

#### Registro

La consulta crea o reemplaza `consulta.nueva` con un ID de demostración estable y luego intenta insertar el mismo nombre con otro ID para comprobar que el índice único rechaza el duplicado.

<!-- Insertar aquí después de ejecutar y guardar la captura: ![Consulta de registro](./img/register-query.png) -->

#### Inicio de sesión

![Consulta de login](./img/login-query.png)

#### Inventario

![Consulta de inventario](./img/inventario-query.png)

#### Detalle del recuerdo

![Consulta de detalle](./img/detalle-flor-query.png)

#### Favorito

![Consulta para alternar favorito](./img/favorito-query.png)

#### Retiro del jardín

![Consulta para quitar una flor del jardín](./img/quitar-flor-query.png)

#### Agregación

![Resultado de las agregaciones](./img/agregaciom-query.png)

---

## 7. Índices

Ejecutar:

```bash
npm run q:explain
```

| Índice | Colección | Consulta acelerada | Tipo |
|---|---|---|---|
| `usernameLower: 1` | `users` | Buscar usuario al iniciar sesión | Único |
| `email: 1` | `users` | Validar correo disponible o localizar cuenta | Único |
| `slug: 1` | `flowers` | Buscar una flor por identificador | Único |
| `userId: 1, location: 1, receivedAt: -1` | `keepsakes` | Inventario por usuario y ubicación, recientes primero | Compuesto |
| `userId: 1, favorite: 1, receivedAt: -1` | `keepsakes` | Listar favoritos recientes | Compuesto |
| `userId: 1, placement.slot: 1` | `keepsakes` | Evitar ocupar el mismo slot del jardín | Único parcial |
| `userId: 1, location: 1` | `keepsakes` | Mantener un solo recuerdo en el hogar | Único parcial |
| `claimToken: 1` | `keepsakes` | Buscar reclamos pendientes | Único parcial |

### Evidencia con `explain()`

La consulta se ejecuta sobre `keepsakes` y sus índices definidos en el modelo.

| Consulta | Plan antes | Documentos antes | Plan después | Documentos después | Índice creado |
|---|---|---:|---|---:|---|
| Inventario reciente | `SORT > COLLSCAN` | Depende de la base | `FETCH > IXSCAN` si el índice aplica | Depende de la base | `userId_1_location_1_receivedAt_-1` |

- Tiempo reportado antes: 0 ms para ambas consultas.
- Tiempo reportado después: 1 ms para ambas consultas.
- Documentos devueltos: 1 para cada consulta en la base actual.
- Claves de índice examinadas después: 1 para cada consulta.

El plan y las métricas dependen del tamaño y contenido de la base. El script imprime la salida completa de `explain("executionStats")` para que se pueda verificar el índice usado en el entorno actual.

Captura:

![Explain antes y después](./img/explain-query.png)

---

## 8. Cómo ejecutarlo

### Requisitos

- Node.js 20.6 o superior (los scripts usan `node --env-file`).
- Cuenta o instancia de MongoDB.
- Dependencias del proyecto instaladas.

### Configuración

1. Instalar dependencias:

```bash
npm install
```

2. Crear `.env` a partir de `.env.example`:

```bash
cp .env.example .env
```

3. Completar `MONGO_URI` en `.env` sin subir credenciales reales al repositorio:

```env
MONGO_URI=
```

### Crear y cargar la base

```bash
npm run seed
```

La ejecución puede repetirse; el script actualiza o reemplaza los datos de prueba relacionados.

### Ejecutar consultas

```bash
npm run q:login
npm run q:register
npm run q:inventario
npm run q:detalle
npm run q:favorito
npm run q:plantar
npm run q:quitar
npm run q:agregacion
npm run q:invalido
npm run q:explain
```

### Resultados esperados

- `npm run seed` aplica los validadores y carga 10 documentos relacionados en cada una de las cuatro colecciones.
- Al repetir `npm run seed`, cada colección conserva los mismos 10 documentos de seed y no se duplican.
- Las consultas de favorito y jardín restauran los cambios temporales; `q:register` mantiene un usuario de demostración estable.

---

## 9. Uso de IA generativa

### Herramientas utilizadas

| Herramienta | Uso |
|---|---|
| GitHub Copilot en VS Code | Revisión del repositorio, identificación de apartados faltantes, corrección de la semilla y estructuración/completado del informe. |

### Prompts principales

1. "Revisa el repositorio y el PDF para identificar qué falta según la rúbrica."
2. "Arregla la semilla para que pueda ejecutarse de forma repetible sin duplicados."
3. "Crea la estructura de `docs/bd-nosql.md` y completa las capturas disponibles en `docs/img`."
4. "Completa el informe y haz preguntas paso a paso antes de modificar cada apartado."

### Correcciones realizadas

- Se confirmó que el modelo no utiliza una colección independiente para ubicaciones de jardín; estas se representan mediante `location: "garden"` y `placement.slot` en `keepsakes`.
- Se hizo que la carga use reemplazos por ID estable para que los recuerdos de prueba puedan repetirse sin duplicados.
- Se estructuró el informe con las siete áreas exigidas por la rúbrica y se enlazaron las capturas existentes.
- Se añadieron descripciones de embebido, referencias, validación y repetibilidad.

### Validación humana

Los cambios fueron revisados y ejecutados manualmente. Se comprobó `npm run seed` dos veces consecutivas y se verificó que ambas ejecuciones finalizan correctamente. También se ejecutó `npm run q:agregacion` después de la carga y se revisó que las rutas de las imágenes enlazadas existieran en `docs/img`. Las indicaciones de la IA se contrastaron con la rúbrica y con el código real del repositorio; los comentarios pendientes se mantienen únicamente en apartados que requieren información personal o nueva evidencia visual.
