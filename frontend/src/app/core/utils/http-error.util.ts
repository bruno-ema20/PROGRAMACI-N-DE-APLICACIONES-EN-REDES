
import { HttpErrorResponse } from '@angular/common/http';

export function obtenerMensajeError(
  error: unknown,
  mensajePredeterminado = 'No se pudo completar la operación.'
): string {

  if (!(error instanceof HttpErrorResponse)) {
    return mensajePredeterminado;
  }

  if (error.status === 0) {
    return 'No se pudo conectar con el servidor.';
  }

  const mensaje = error.error?.message;

  if (typeof mensaje === 'string' && mensaje.trim()) {
    return mensaje;
  }

  switch (error.status) {

    case 400:
      return 'Los datos enviados no son válidos.';

    case 401:
      return 'Tu sesión ha expirado.';

    case 403:
      return 'No tienes permisos para realizar esta operación.';

    case 404:
      return 'El registro solicitado no existe.';

    case 409:
      return 'La operación genera un conflicto con los datos existentes.';

    case 500:
      return 'Ocurrió un error interno en el servidor.';

    default:
      return mensajePredeterminado;

  }

}
