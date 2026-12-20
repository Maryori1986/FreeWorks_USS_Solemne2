import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ComentarioPayload } from '../../core/models';

@Component({
  selector: 'app-comment-form',
  standalone: false,
  template: `
    <form #f="ngForm" (ngSubmit)="submit(f)" class="modal-form" novalidate>
      <label
        >Nombre del cliente *<input
          class="input"
          name="autor"
          [(ngModel)]="autor"
          required
          minlength="2"
          placeholder="Ej. Nova Studio"
      /></label>
      <label
        >Comentario del cliente *<textarea
          class="input"
          name="texto"
          [(ngModel)]="texto"
          required
          minlength="3"
          rows="5"
          placeholder="Comentario, observación o solicitud del cliente"
        ></textarea>
      </label>
      <p class="field-error" *ngIf="f.submitted && f.invalid">
        Escribe al menos 2 caracteres en el nombre y 3 en el comentario.
      </p>
      <p class="form-hint">
        Los comentarios quedan asociados al proyecto y se guardan en la base de datos.
      </p>
      <div class="form-footer">
        <button class="btn btn-soft" type="button" (click)="cancel.emit()">Cancelar</button
        ><button class="btn btn-primary" type="submit">Registrar comentario</button>
      </div>
    </form>
  `,
})
export class CommentFormComponent {
  @Input({ required: true }) projectId = 0;
  @Input() autor = '';
  @Output() save = new EventEmitter<ComentarioPayload>();
  @Output() cancel = new EventEmitter<void>();
  texto = '';
  submit(form: NgForm): void {
    if (form.invalid) return;
    this.save.emit({ proyecto: this.projectId, autor: this.autor.trim(), texto: this.texto.trim() });
  }
}
