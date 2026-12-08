export class HttpError extends Error {
  constructor(statusCode, message, code) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    this.status = statusCode;
    if (code) this.code = code;
  }
}

export function createError(statusCode, message, code) {
  return new HttpError(statusCode, message, code);
}

export const badRequest = (message = "Solicitud incorrecta") =>
  createError(400, message, "BAD_REQUEST");

export const unauthorized = (message = "No autorizado") =>
  createError(401, message, "UNAUTHORIZED");

export const paymentRequired = (message = "Pago requerido") =>
  createError(402, message, "PAYMENT_REQUIRED");

export const forbidden = (message = "Acceso prohibido") =>
  createError(403, message, "FORBIDDEN");

export const notFound = (message = "Recurso no encontrado") =>
  createError(404, message, "NOT_FOUND");

export const methodNotAllowed = (message = "Método no permitido") =>
  createError(405, message, "METHOD_NOT_ALLOWED");

export const notAcceptable = (message = "Solicitud no aceptable") =>
  createError(406, message, "NOT_ACCEPTABLE");

export const requestTimeout = (message = "La solicitud agotó el tiempo") =>
  createError(408, message, "REQUEST_TIMEOUT");

export const conflict = (message = "Conflicto") =>
  createError(409, message, "CONFLICT");

export const gone = (message = "El recurso ya no está disponible") =>
  createError(410, message, "GONE");

export const lengthRequired = (message = "Se requiere la longitud del contenido") =>
  createError(411, message, "LENGTH_REQUIRED");

export const preconditionFailed = (message = "Precondición fallida") =>
  createError(412, message, "PRECONDITION_FAILED");

export const payloadTooLarge = (message = "Carga demasiado grande") =>
  createError(413, message, "PAYLOAD_TOO_LARGE");

export const unsupportedMediaType = (message = "Tipo de contenido no compatible") =>
  createError(415, message, "UNSUPPORTED_MEDIA_TYPE");

export const unprocessableEntity = (message = "Entidad no procesable") =>
  createError(422, message, "UNPROCESSABLE_ENTITY");

export const tooManyRequests = (message = "Demasiadas solicitudes") =>
  createError(429, message, "TOO_MANY_REQUESTS");

export const internalServerError = (message = "Error interno del servidor") =>
  createError(500, message, "INTERNAL_SERVER_ERROR");

export const notImplemented = (message = "Función no implementada") =>
  createError(501, message, "NOT_IMPLEMENTED");

export const badGateway = (message = "Respuesta inválida del servidor externo") =>
  createError(502, message, "BAD_GATEWAY");

export const serviceUnavailable = (message = "Servicio no disponible") =>
  createError(503, message, "SERVICE_UNAVAILABLE");

export const gatewayTimeout = (message = "El servidor externo agotó el tiempo") =>
  createError(504, message, "GATEWAY_TIMEOUT");

// Aliases frecuentes para mantener una API sencilla.
export const validationError = unprocessableEntity;
export const internal = internalServerError;

export const httpErrors = Object.freeze({
  badRequest,
  unauthorized,
  paymentRequired,
  forbidden,
  notFound,
  methodNotAllowed,
  notAcceptable,
  requestTimeout,
  conflict,
  gone,
  lengthRequired,
  preconditionFailed,
  payloadTooLarge,
  unsupportedMediaType,
  unprocessableEntity,
  validationError,
  tooManyRequests,
  internalServerError,
  internal,
  notImplemented,
  badGateway,
  serviceUnavailable,
  gatewayTimeout,
});

export default httpErrors;