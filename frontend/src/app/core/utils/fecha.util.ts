
export function fechaLocalHoy(): string {

  const hoy = new Date();

  const anio = hoy.getFullYear();

  const mes = String(hoy.getMonth() + 1)
    .padStart(2, '0');

  const dia = String(hoy.getDate())
    .padStart(2, '0');

  return `${anio}-${mes}-${dia}`;

}

export function calcularEdad(
  fechaNacimiento: string
): number {

  const [anio, mes, dia] = fechaNacimiento
    .split('-')
    .map(Number);

  const hoy = new Date();

  let edad = hoy.getFullYear() - anio;

  const mesActual = hoy.getMonth() + 1;

  const diaActual = hoy.getDate();

  if (
    mesActual < mes ||
    (mesActual === mes && diaActual < dia)
  ) {

    edad--;

  }

  return edad;

}

export function formatearFecha(
  fecha: string
): string {

  const [anio, mes, dia] = fecha.split('-');

  return `${dia}/${mes}/${anio}`;

}

export function fechaHoraLocalActual(): string {

  const ahora = new Date();

  const hora = String(ahora.getHours())
    .padStart(2, '0');

  const minuto = String(ahora.getMinutes())
    .padStart(2, '0');

  const segundo = String(ahora.getSeconds())
    .padStart(2, '0');

  return `${fechaLocalHoy()}T${hora}:${minuto}:${segundo}`;

}

export function formatearFechaHora(
  fechaHora: string
): string {

  const [fecha, hora] = fechaHora.split('T');

  return `${formatearFecha(fecha)} - ${hora.slice(0, 5)}`;

}

export function generarTurnos(): string[] {

  return Array.from({ length: 48 }, (_, indice) => {

    const hora = String(Math.floor(indice / 2))
      .padStart(2, '0');

    const minuto = indice % 2 === 0 ? '00' : '30';

    return `${hora}:${minuto}`;

  });

}
