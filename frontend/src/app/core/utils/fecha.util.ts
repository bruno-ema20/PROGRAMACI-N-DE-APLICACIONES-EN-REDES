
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
