import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface DatosConfirmar {
  titulo: string;
  texto: string;
  accion: string;
}

/** confirmación para acciones que no se pueden deshacer */
@Component({
  selector: 'app-confirmar-dialog',
  template: `
    <div class="dialogo">
      <h2 class="c-red">{{ datos.titulo }}</h2>
      <p class="c-sub">{{ datos.texto }}</p>
      <div class="flex gap-2">
        <button type="button" class="btn flex-1" (click)="cerrar(false)">cancelar</button>
        <button type="button" class="btn btn-danger flex-1" (click)="cerrar(true)">{{ datos.accion }}</button>
      </div>
    </div>
  `,
})
export class ConfirmarDialog {
  private dialogRef = inject<MatDialogRef<ConfirmarDialog, boolean>>(MatDialogRef);
  readonly datos = inject<DatosConfirmar>(MAT_DIALOG_DATA);

  cerrar(respuesta: boolean): void {
    this.dialogRef.close(respuesta);
  }
}
