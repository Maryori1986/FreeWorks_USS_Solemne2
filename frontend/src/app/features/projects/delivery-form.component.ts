import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgForm } from '@angular/forms';
import { EntregablePayload } from '../../core/models';

@Component({
  selector: 'app-delivery-form',
  standalone: false,
  template: `
    <form #f="ngForm" (ngSubmit)="submit(f)" class="modal-form" novalidate>
      <label
        >Nombre del entregable *<input
          class="input"
          name="titulo"
          [(ngModel)]="titulo"
          required
          minlength="3"
          #t="ngModel"
          placeholder="Ej. Propuesta de diseño"
        /><small class="field-error" *ngIf="t.invalid && (t.touched || submitted)"
          >Mínimo 3 caracteres.</small
        ></label
      >
      <label
        >Descripción *<textarea
          class="input"
          rows="3"
          name="descripcion"
          [(ngModel)]="descripcion"
          required
          minlength="5"
          #d="ngModel"
          placeholder="Qué se entregará en esta etapa"
        ></textarea
        ><small class="field-error" *ngIf="d.invalid && (d.touched || submitted)"
          >Mínimo 5 caracteres.</small
        ></label
      >
      <div class="two-fields">
        <label
          >Fecha de entrega *<input
            type="date"
            class="input"
            name="fecha_entrega"
            [(ngModel)]="fecha_entrega"
            required
          /><small class="field-error" *ngIf="submitted && !fecha_entrega"
            >Selecciona una fecha.</small
          ></label
        ><label
          >Archivo simulado
          <input
            type="file"
            class="input input-file"
            (change)="onFileChange($event)"
            accept=".pdf,.doc,.docx,.png,.jpg,.zip"
          /><small class="form-hint">Solo guardamos el nombre. No se sube el archivo.</small></label
        >
      </div>
      <label class="check-label"
        ><input type="checkbox" name="entregado" [(ngModel)]="entregado" /> Marcar como entregado</label
      >
      <div class="form-footer">
        <button class="btn btn-soft" type="button" (click)="cancel.emit()">Cancelar</button
        ><button class="btn btn-primary" type="submit">Agregar entregable</button>
      </div>
    </form>
  `,
})
export class DeliveryFormComponent {
  @Input({ required: true }) projectId = 0;
  @Output() save = new EventEmitter<EntregablePayload>();
  @Output() cancel = new EventEmitter<void>();
  submitted = false;
  titulo = '';
  descripcion = '';
  fecha_entrega = '';
  archivo_simulado = '';
  entregado = false;
  onFileChange(e: Event): void {
    const input = e.target as HTMLInputElement;
    this.archivo_simulado = input.files?.[0]?.name || '';
  }
  submit(form: NgForm): void {
    this.submitted = true;
    if (form.invalid || !this.fecha_entrega) return;
    this.save.emit({
      proyecto: this.projectId,
      titulo: this.titulo.trim(),
      descripcion: this.descripcion.trim(),
      fecha_entrega: this.fecha_entrega,
      archivo_simulado: this.archivo_simulado,
      entregado: this.entregado,
    });
  }
}
