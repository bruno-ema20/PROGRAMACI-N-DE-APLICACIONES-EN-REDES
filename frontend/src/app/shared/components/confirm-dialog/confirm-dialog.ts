
import {
  Component,
  ElementRef,
  AfterViewInit,
  viewChild,
  input,
  output
} from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  imports: [],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css'
})
export class ConfirmDialog implements AfterViewInit {

  readonly titulo = input('Confirmar operación');

  readonly mensaje = input(
    '¿Estás seguro de realizar esta operación?'
  );

  readonly textoConfirmar = input('Confirmar');

  readonly procesando = input(false);

  readonly confirmar = output<void>();

  readonly cancelar = output<void>();

  private readonly dialogo =
    viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  ngAfterViewInit(): void {

    this.dialogo().nativeElement.showModal();

  }

  cerrar(): void {

    if (!this.procesando()) {
      this.cancelar.emit();
    }

  }

  aceptar(): void {

    if (!this.procesando()) {
      this.confirmar.emit();
    }

  }

  manejarEscape(event: Event): void {

    event.preventDefault();

    this.cerrar();

  }

}
