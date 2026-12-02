
import {
  Component,
  input,
  computed
} from '@angular/core';

import {
  EstadoCita
} from '../../../models/cita.model';

@Component({
  selector: 'app-status-badge',
  imports: [],
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.css'
})
export class StatusBadge {

  readonly estado = input.required<EstadoCita>();

  readonly etiqueta = computed(() => {

    const etiquetas: Record<EstadoCita, string> = {
      PENDIENTE: 'Pendiente',
      ATENDIDA: 'Atendida',
      CANCELADA: 'Cancelada'
    };

    return etiquetas[this.estado()];

  });

}
