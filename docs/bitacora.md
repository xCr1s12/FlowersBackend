# Tecnologías Web y Móvil — Bitácora de proyecto

**Asignatura:** Tecnologías Web y Móvil  
**Fecha:** 9 de diciembre de 2026  
**Estudiante:** Cristóbal Oñate

## Resumen del proyecto

Flowers es una aplicación que vincula obsequios florales físicos con experiencias digitales mediante códigos QR generados por comercios asociados. El usuario escanea un código, reclama el recuerdo y puede conservarlo en su inventario, colocarlo en el hogar o plantarlo en un jardín virtual.

La solución se divide en:

- **Cliente móvil:** React Native con Expo y Expo Router.
- **API:** Node.js con **Fastify**.
- **Base de datos:** MongoDB con Mongoose.
- **Despliegue:** Render.
- **Funcionalidad nativa:** cámara y escaneo de códigos QR mediante `expo-camera`.

El proyecto incluye interfaces para autenticación, perfil, edición del perfil, ajustes, inventario, detalle de tarjeta, jardín, hogar y escáner. Las pestañas principales conectadas son **Inventario**, **Jardín** y **Perfil**.

## Operaciones principales

- **Operación de creación:** registro de usuario y creación/reclamación de recuerdos.
- **Operación de actualización:** edición de perfil, cambios de preferencias, correo y contraseña.
- **Operación nativa:** escaneo de un código QR con la cámara del dispositivo.
- **Manejo de errores y validación:** validación de inicio de sesión, entradas Zod, respuestas HTTP y errores al consultar o enviar datos.

### Evidencia de las operaciones

#### Registro e inicio de sesión

![Registro de usuario](./img/09-register.jpg)

![Inicio de sesión](./img/10-login.jpg)

#### Creación y reclamación de un keepsake

La captura de un keepsake recibido muestra el resultado de escanear el código QR y reclamar el obsequio:

![Keepsake reclamado](./img/keepsake_claimed.png)

Después de reclamarlo, el recuerdo aparece en el inventario para consultar su detalle, marcarlo como favorito o colocarlo en el hogar o jardín:

![Inventario con keepsake](./img/06-inventario-con-keepsake.jpg)

#### Actualización del perfil

![Pantalla de perfil](./img/07-perfil.jpg)

Desde esta pantalla se puede editar el perfil o abrir los ajustes para cambiar preferencias, idioma, correo y contraseña.

#### Funcionalidad nativa del escáner

![Solicitud de permiso del escáner](./img/03-escaner-permiso-camara-pantalla-a.jpg)

![Permiso nativo de Android](./img/05-escaner-permiso-sistema-android.jpg)

![Escáner con cámara activa](./img/04-escaner-qr-camara-activa.jpg)

#### Carga y manejo de errores

![Estado de carga del inventario](./img/01-inventario-recarga-esqueleton.jpg)

![Error de carga con opción de reintentar](./img/02-error-carga-datos-reintentar.jpg)

## Arquitectura del backend

El backend usa una arquitectura por capas:

1. **Rutas:** definen las operaciones HTTP y el prefijo de cada recurso.
2. **Middlewares:** verifican el JWT, cargan el usuario autenticado y procesan errores.
3. **Controladores:** reciben HTTP, ejecutan la validación Zod y llaman a los servicios.
4. **Servicios:** contienen las reglas de negocio, como reclamar, plantar, retirar o cambiar favoritos.
5. **Repositorios:** construyen consultas Mongoose y aislan el acceso a MongoDB.
6. **Modelos:** definen documentos, tipos, validadores y relaciones Mongoose.
7. **Base de datos:** MongoDB almacena las colecciones y aplica validadores JSON Schema.

Flujo general de una solicitud:

```text
Aplicación móvil
  -> ruta HTTP
  -> middleware JWT (si la ruta es privada)
  -> controlador
  -> esquema Zod
  -> servicio
  -> repositorio/modelo Mongoose
  -> MongoDB
  -> respuesta JSON o error estructurado
```

## Endpoints públicos y privados

| Tipo | Método y ruta | Función |
|---|---|---|
| Público | `GET /health` | Comprobar que la API está disponible. |
| Público | `POST /auth/register` | Crear una cuenta y emitir un JWT. |
| Público | `POST /auth/login` | Verificar credenciales y emitir un JWT. |
| Público | `GET /flowers` | Consultar el catálogo activo de flores. |
| Público | `GET /flowers/:slug` | Consultar una flor activa por slug. |
| Privado | `GET /users/by-username/:username` | Consultar el perfil público de un usuario. |
| Privado | `PATCH /users/me` | Editar perfil, usuario y ajustes. |
| Privado | `PATCH /users/me/preferences` | Actualizar preferencias. |
| Privado | `PATCH /users/me/email` | Cambiar correo verificando la contraseña actual. |
| Privado | `PATCH /users/me/password` | Cambiar contraseña verificando la actual. |
| Privado | `POST /keepsakes/florist` | Crear un recuerdo pendiente asociado a un remitente. |
| Privado | `POST /keepsakes` | Crear un recuerdo desde la cuenta autenticada. |
| Privado | `POST /keepsakes/claim` | Reclamar un recuerdo usando su código QR. |
| Privado | `GET /keepsakes` | Listar recuerdos por ubicación o favorito. |
| Privado | `GET /keepsakes/:id` | Obtener el detalle de un recuerdo propio. |
| Privado | `PATCH /keepsakes/:id/location` | Mover un recuerdo a inventario, hogar o jardín. |
| Privado | `PATCH /keepsakes/:id/growth-stage` | Aumentar un nivel de crecimiento (máximo 8) y otorgar 5 XP al dueño. |
| Privado | `POST /keepsakes/:id/plant` | Plantar un recuerdo en un slot del jardín. |
| Privado | `DELETE /keepsakes/:id/plant` | Retirar un recuerdo del jardín. |
| Privado | `GET /keepsakes/:id/planted` | Comprobar si el recuerdo está plantado. |
| Privado | `PATCH /keepsakes/:id/favorite` | Marcar o desmarcar como favorito. |
| Privado | `DELETE /keepsakes/:id` | Eliminar un recuerdo propio. |
| Administrador | `POST /admin/flowers` | Crear una flor en el catálogo. |

Los JWT emitidos al registrarse o iniciar sesión expiran a los 7 días.

Las rutas privadas usan `Authorization: Bearer <token>`. La protección predeterminada se aplica en `onRequest`, salvo en las rutas marcadas con `public: true`. El endpoint administrativo exige además `role: "admin"`.

## Ubicación y despliegue

- Backend desplegado en Render: https://flowersbackend-ygdy.onrender.com
- Entrypoint: `src/server.js`.
- Configuración de Fastify: `src/app.js`.
- API base local por defecto: `http://localhost:3000`.
- Puerto configurable mediante `PORT`.

## Variables de entorno

El archivo `.env.example` contiene las variables obligatorias:

| Variable | Obligatoria | Uso |
|---|---:|---|
| `MONGO_URI` | Sí | URI de conexión a MongoDB. |
| `JWT_SECRET` | Sí | Secreto para firmar y verificar JWT. |

Variables adicionales utilizadas por el proyecto:

| Variable | Obligatoria | Valor predeterminado | Uso |
|---|---:|---|---|
| `PORT` | No | `3000` | Puerto HTTP. |
| `NODE_ENV` | No | desarrollo | Activa el logger de producción y oculta detalles internos de errores. |
| `SEED_DEMO_PASSWORD` | No | `Flowers123!` | Contraseña de las cuentas creadas por la semilla. |

## Modelos NoSQL

### Colección `users`

- `_id`: `ObjectId`, identificador MongoDB.
- `authUid`: `String`, único e inmutable; identifica al usuario autenticado.
- `username`: `String`, 3–25 caracteres.
- `usernameLower`: `String`, único y derivado de `username`.
- `role`: `String`, `"user"` o `"admin"`.
- `passwordHash`: `String`, hash Argon2; no se devuelve en respuestas normales.
- `email`: `String` o `null`, máximo 254 caracteres.
- `profileDescription`: `String` o `null`, máximo 160 caracteres.
- `avatarId`: número entero entre 1 y 6.
- `preferences`: objeto embebido con `language`, `notificationsEnabled`, `soundsEnabled` y `ambienceEnabled`.
- `progress.xpTotal`: número entero mayor o igual a cero.
- `progress.level`: nivel entero desde 1, calculado como
  `floor(xpTotal / 100) + 1`.
- `terms`: objeto embebido con `version` y `acceptedAt` (`Date`).
- `createdAt` y `updatedAt`: fechas BSON.

### Colección `usernames`

- `_id`: `String`, nombre normalizado usado como identificador reservado.
- `uid`: `String`, referencia lógica a `users.authUid`.
- `createdAt`: `Date`.

### Colección `flowers`

- `_id`: `ObjectId`.
- `slug`: `String`, único y normalizado.
- `name`: `String`, 2–50 caracteres.
- `nameLower`: `String`, único y derivado de `name`.
- `accentColor`: `String` hexadecimal, por ejemplo `#D94A64`.
- `imagePath`, `spritePath` y `growthSpritePath`: `String` o `null`.
- `imageUrl`, `spriteUrl` y `growthSpriteUrl`: URL HTTP/HTTPS o `null`.
  `growthSpritePath` y `growthSpriteUrl` son opcionales y representan el sprite
  de crecimiento.
- `assetVersion`: número entero.
- `imageResizeMode`: `cover`, `contain`, `stretch`, `center` o `repeat`.
- `active`: booleano.
- `createdAt` y `updatedAt`: fechas.

### Colección `keepsakes`

- `_id`: `ObjectId`.
- `userId`: `ObjectId` o `null`; referencia a `users._id`.
- `flowerId`: `ObjectId`; referencia obligatoria a `flowers._id`.
- `titleSnapshot`: `String`, 1–50 caracteres.
- `location`: `inventory`, `home` o `garden`.
- `placement`: objeto embebido con `slot` y `placedAt`, o ausente.
- `favorite`: booleano.
- `receivedAt`: `Date` o `null`.
- `claimToken`: `String` temporal y único.
- `claimExpiresAt`: `Date` temporal.
- `message`: `String`, máximo 300 caracteres.
- `sender`: objeto embebido con `uid`, `displayName`, `avatarId` y `avatarPath`.
- `createdAt` y `updatedAt`: fechas.

## Documentos de ejemplo

### Usuario

```json
{
  "_id": { "$oid": "64f000000000000000000001" },
  "authUid": "seed-user-01",
  "username": "lucia.rios",
  "usernameLower": "lucia.rios",
  "role": "user",
  "email": "lucia.rios@example.com",
  "profileDescription": "Jardinero de demostración 1.",
  "avatarId": 1,
  "preferences": {
    "language": "es",
    "notificationsEnabled": true,
    "soundsEnabled": true,
    "ambienceEnabled": false
  },
  "progress": { "xpTotal": 0, "level": 1 }
}
```

### Flor

```json
{
  "_id": { "$oid": "64f100000000000000000001" },
  "slug": "rosa-roja",
  "name": "Rosa roja",
  "nameLower": "rosa roja",
  "accentColor": "#D94A64",
  "imagePath": "/images/flowers/rosa-roja.webp",
  "spritePath": "/images/flowers/rosa-roja-sprite.webp",
  "growthSpritePath": "/images/flowers/rosa-roja-growth-sprite.webp",
  "assetVersion": 1,
  "imageResizeMode": "contain",
  "active": true
}
```

### Recuerdo

```json
{
  "_id": { "$oid": "64f200000000000000000001" },
  "userId": { "$oid": "64f000000000000000000001" },
  "flowerId": { "$oid": "64f100000000000000000001" },
  "titleSnapshot": "Rosa roja",
  "location": "garden",
  "placement": { "slot": 1, "placedAt": "2026-01-01T12:00:00.000Z" },
  "favorite": true,
  "receivedAt": "2026-01-01T12:01:00.000Z",
  "message": "Que esta flor te recuerde cuánto te aprecio.",
  "sender": {
    "uid": "seed-sender-01",
    "displayName": "Remitente 1",
    "avatarId": 1,
    "avatarPath": null
  }
}
```

### Nombre reservado

```json
{
  "_id": "lucia.rios",
  "uid": "seed-user-01",
  "createdAt": "2026-01-01T12:00:00.000Z"
}
```

## Datos embebidos y referenciados

Datos embebidos:

- `preferences` y `progress` dentro de `users`; contienen ajustes y progreso asociados al usuario y se leen junto a su perfil.
- `terms` dentro de `users`; mantiene la versión aceptada y su fecha sin otra colección.
- `sender` dentro de `keepsakes`; permite mostrar el remitente y su avatar en el recuerdo sin consultas adicionales.
- `placement` dentro de `keepsakes`; guarda la ubicación y el slot junto al recuerdo.

Datos referenciados:

- `keepsakes.userId -> users._id` representa la propiedad del recuerdo.
- `keepsakes.flowerId -> flowers._id` relaciona el recuerdo con el catálogo maestro.
- `usernames.uid -> users.authUid` relaciona el nombre reservado con la cuenta.

Esta combinación evita una colección intermedia para preferencias o colocaciones y evita duplicar todo el catálogo dentro de cada recuerdo. Las referencias también permiten modificar datos maestros y mantener una única ubicación o propietario por relación.

## Índices y consultas principales

Índices relevantes:

- `users.usernameLower`: índice único para iniciar sesión y actualizar perfiles.
- `users.email`: índice único parcial para correos existentes.
- `flowers.slug` y `flowers.nameLower`: índices únicos para catálogo.
- `keepsakes.userId + location + receivedAt`: inventario por usuario y fecha reciente.
- `keepsakes.userId + favorite + receivedAt`: favoritos recientes.
- `keepsakes.userId + placement.slot`: índice único parcial que impide repetir un slot en el jardín.
- `keepsakes.userId + location`: índice único parcial que permite solo un recuerdo en el hogar.
- `keepsakes.claimToken`: índice único parcial para reclamaciones pendientes.

Ejemplo de filtros usados por las seed y las consultas:

```js
{ userId: user._id, location: "inventory" }
{ userId: user._id, location: "garden", "placement.slot": 1 }
{ userId: user._id, favorite: true }
{ claimToken: token, userId: null, receivedAt: null }
```

La consulta de inventario usa el índice compuesto y `receivedAt: -1` para ordenar recuerdos recientes sin ordenar en memoria.

## Operaciones de los repositories

### Base repository

- `findMany`: búsqueda múltiple con filtros, orden, límite, población y sesión.
- `findById`: búsqueda por identificador.
- `findOne`: primera coincidencia por filtro.
- `create`: inserta mediante `Model.create`.
- `updateById`: parchea con `$set` y validadores.
- `deleteById`: elimina por `_id`.

### User repository

- `findByUid`, `findByAuthUidWithPassword` y `findByIdentifier`.
- `findByUsername` excluye datos sensibles.
- `existsByUsername` y `existsByEmail`.
- `updateByAuthUid` modifica perfil o preferencias con `$set`.
- `addXp` actualiza atómicamente el XP total y el nivel correspondiente.

### Keepsake repository

- `claimByToken` reclama un recuerdo pendiente con actualización y elimina el token al usarlo.
- `findOwned` obtiene solo recuerdos del usuario.
- `findByLocation` y `findFavorites` filtran por ubicación o favorito.
- `findBySlot` comprueba ocupación de un slot.
- `updateLocation` mueve el recuerdo y actualiza o elimina `placement`.
- `setFavorite` y `toggleFavorite` modifican favoritos.
- `incrementGrowthStage` aumenta atómicamente el crecimiento hasta el nivel 8.
- `deleteOwned` y `deletePendingBySender` realizan eliminaciones restringidas.

### Flower repository

- `findActive` obtiene el catálogo activo.
- `findActiveBySlug` obtiene una flor activa por slug.
- Hereda `create` del repositorio base para el endpoint administrativo.

## Estados del frontend y ubicación por pantalla

Los estados siguientes corresponden al frontend; no se modificó su repositorio desde este documento.

- **Autenticación:** inicio de sesión y registro usan estado para formulario, visibilidad de contraseña, carga y errores. También recuperan o guardan la sesión en almacenamiento seguro.
- **Inventario:** `filtroActivo`, tarjetas cargadas, estados de favorito y ubicación, detalle de una tarjeta y avisos de carga/error.
- **Detalle de inventario:** estado de tarjeta volteada, ubicación actual y acciones de plantar, retirar o mover al hogar.
- **Jardín:** flores plantadas, asignaciones por slot, disponibilidad de espacio, carga inicial y animación de avisos.
- **Hogar:** estado de mesa vacía y lista de recuerdos colocados en el hogar.
- **Perfil:** usuario actual, cantidad de recuerdos, progreso/XP, nivel y diálogo de cierre de sesión.
- **Editar perfil:** nombre, descripción, avatar seleccionado y estados de validación y guardado.
- **Ajustes:** preferencias cargadas, preferencia que se está guardando, idioma seleccionado y aviso de error/reintento.
- **Idioma:** el estado global `IdiomaContext` conserva el idioma seleccionado entre las pantallas.
- **Ayuda y términos:** preguntas abiertas o contenido legal y navegación de retorno.
- **Escáner:** permiso concedido/rechazado, carga de permiso y dato QR detectado.

La navegación usa Expo Router: el perfil tiene rutas de índice, editar perfil, ajustes, idioma, ayuda y términos.

## Funcionalidad nativa: escáner QR

Se utiliza `expo-camera` versión `~58.0.14`. El paquete solicita el permiso de cámara del sistema al dispositivo mediante `useCameraPermissions()`.

En Android, el usuario puede aprobar o rechazar el acceso, y según el comportamiento de Android puede seleccionar permisos asociados a cada uso o conservados durante la sesión de la aplicación. Si rechaza el permiso:

- no se monta `CameraView`;
- se muestra una pantalla con el estado pendiente/rechazado;
- el botón permite solicitar nuevamente el permiso;
- no se escanea ningún código hasta que exista autorización.

Cuando se concede el permiso, la cámara trasera analiza tipos QR y el dato detectado se muestra como resultado. La vista permite escanear otro código sin reiniciar toda la aplicación.

La captura de ejemplo del flujo de reclamación está disponible en `docs/img/keepsake_claimed.png`.

## Validación del backend con Zod

Zod valida entradas antes de llegar a los servicios:

- **Registro:** usuario entre 3 y 25 caracteres, correo válido y normalizado, contraseña entre 8 y 72 caracteres y aceptación obligatoria de términos.
- **Login:** identificador no vacío y contraseña no vacía.
- **Nombre de usuario:** 3–25 caracteres al consultar o actualizar.
- **Perfil:** solo campos permitidos, descripción máxima de 160 caracteres y avatar entero entre 1 y 6. Objetos desconocidos son rechazados.
- **Preferencias:** solo `language`, `notificationsEnabled`, `soundsEnabled` y `ambienceEnabled`; idioma limitado a `es`, `en` o `it`.
- **Correo:** formato válido, máximo 254 caracteres y contraseñas normalizadas en minúsculas.
- **Contraseña:** contraseña actual obligatoria y nueva contraseña entre 8 y 72 caracteres.
- **Flores:** slug válido, nombre 2–50 caracteres, color hexadecimal, URL HTTP/HTTPS, modo de ajuste permitido y al menos una imagen/ruta de sprite.
- **Recuerdos:** `_id` MongoDB de 24 caracteres hexadecimales, mensaje máximo de 300 caracteres y ubicaciones válidas.
- **Movimiento:** unión discriminada por ubicación. Jardín exige slot entero de 1 a 8; hogar no usa slot; inventario elimina la colocación.
- **Favorito:** valor booleano obligatorio.
- **Reclamo:** token no vacío.
- **Consultas:** ubicación válida y favorito convertido desde `"true"` o `"false"`.

Las validaciones fallidas producen `422` con código `UNPROCESSABLE_ENTITY` y una lista de mensajes. Los errores HTTP adicionales distinguen autenticación `401`, permisos `403`, conflicto `409`, ausencia `404` y errores internos `500`.

## Manejo de errores al cargar o enviar datos

El frontend representa errores de red o API mediante avisos reintentables, conserva valores anteriores al cancelar y desactiva acciones mientras carga o guarda. El backend entrega respuestas estructuradas con `error.code`, `error.message` y detalles opcionales. En producción se oculta el stack de excepciones.

## Incidente de maquetación generada con IA y correcciones

Al maquetar algunas pestañas mediante IA se encontraron tres problemas principales:

1. **Estilos y colores incorrectos:** se usaron blancos o fondos distintos a la paleta definida.
2. **Barra de estado desaparecida:** no se configuró o no coincidió con el fondo de la pantalla.
3. **Navegación incorrecta:** el botón de Ajustes no regresaba al perfil o apuntaba a la pestaña principal.

Las correcciones buscaron:

- centralizar colores y tipografías en las constantes del proyecto;
- usar `StatusBar` y, donde fue necesario, un componente de fondo para cubrir la barra del sistema;
- mantener los botones dentro de las rutas reales de Expo Router;
- usar el botón de regreso hacia `/perfil` y no hacia la pestaña raíz por defecto;
- restringir cambios futuros a la pantalla indicada y sus recursos compartidos necesarios.

### Commits asociados

Los cambios asociados a estos problemas aparecen principalmente en:

- `29c52d6 — refactor(ui): add status bar background to session and profile screens`: añade `StatusBarBackground` y corrige estilos de barra y layout en perfil, ajustes y ayuda.
- `59aa6ad — feat(perfil): add settings screen and logout action`: crea ajustes, navegación y cierre de sesión.
- `f0f5ebd — feat(perfil): add help screen and profile navigation`: incorpora ayuda y navegación relacionada.
- `691883b — refactor(navigation): add reusable BackButton component`: unifica la navegación de regreso.
- `c71b395 — feat(perfil): add profile editing and terms/privacy screens`: añade edición de perfil y las pantallas de términos y privacidad.

## Prompt de maquetación utilizado

```text
En una Escala 1 a 1 Se necesita llevar la pantalla detallada en la imagen a una pestaña de React Native. Se están usando los iconos personalizados de la carpeta assets/iconos-svg, los colores de constants/colores y la screen existente en screens/perfil.

Usar únicamente los colores de las constantes.
Actuar únicamente bajo la pestaña de Perfil.
Para cada icono se especifica usar los iconos de la carpeta de iconos dada; si no existe se usa un placeholder.
No modificar código fuera de screens/perfil.
```
