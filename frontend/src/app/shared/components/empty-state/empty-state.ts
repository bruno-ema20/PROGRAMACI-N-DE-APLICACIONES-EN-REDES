import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  imports: [],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css'
})
export class EmptyState {

  readonly titulo = input('No hay registros');

  readonly mensaje = input(
    'Todavía no existen datos para mostrar.'
  );

}