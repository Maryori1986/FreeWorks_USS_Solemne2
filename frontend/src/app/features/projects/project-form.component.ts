import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Cliente, Proyecto, ProyectoPayload } from '../../core/models';

@Component({
  selector: 'app-project-form',
  standalone: false,
  template: `
    <form #f="ngForm" (ngSubmit)="submit(f)" class="modal-form" novalidate>
      <div class="two-fields">
        <label
          >Nombre del proyecto *<input
            class="input"
            name="titulo"
            [(ngModel)]="model.titulo"
            required
            minlength="3"
            #tit="ngModel"
            placeholder="Ej. Diseño de plataforma"
          /><small class="field-error" *ngIf="tit.invalid && (tit.touched || submitted)"
            >Mínimo 3 caracteres.</small
          ></label
        >
        <label
          >Cliente *<select
            class="input"
            name="cliente"
            [(ngModel)]="model.cliente"
            required
            #cli="ngModel"
          >
            <option [ngValue]="null">Selecciona un cliente</option>
            <option *ngFor="let c of clients" [ngValue]="c.id">{{ c.nombre }}</option></select
          ><small class="field-error" *ngIf="cli.invalid && (cli.touched || submitted)"
            >El cliente es obligatorio.</small
          ></label
        >
      </div>
      <label
        >Descripción del trabajo *<textarea
          class="input"
          name="descripcion"
          rows="3"
          [(ngModel)]="model.descripcion"
          required
          minlength="10"
          #desc="ngModel"
          placeholder="Describe el alcance y los resultados esperados"
        ></textarea
        ><small class="field-error" *ngIf="desc.invalid && (desc.touched || submitted)"
          >Debes escribir al menos 10 caracteres.</small
        ></label
      >
      <div class="two-fields">
        <label
          >Prioridad<select class="input" name="prioridad" [(ngModel)]="model.prioridad">
            <option value="BAJA">Baja</option>
            <option value="MEDIA">Media</option>
            <option value="ALTA">Alta</option>
          </select></label
        >
        <label
          >Estado<select class="input" name="estado" [(ngModel)]="model.estado">
            <option value="PENDIENTE">Pendiente</option>
            <option value="EN_PROGRESO">En progreso</option>
            <option value="FINALIZADO">Finalizado</option>
            <option value="ATRASADO">Atrasado</option>
          </select></label
        >
      </div>
      <div class="two-fields">
        <label
          >Fecha de inicio *<input
            type="date"
            class="input"
            name="fecha_inicio"
            [(ngModel)]="model.fecha_inicio"
            required /></label
        ><label
          >Fecha límite *<input
            type="date"
            class="input"
            name="fecha_limite"
            [(ngModel)]="model.fecha_limite"
            [min]="model.fecha_inicio"
            required
        /></label>
      </div>
      <p
        class="field-error"
        *ngIf="
          submitted &&
          (!model.fecha_inicio || !model.fecha_limite || model.fecha_limite < model.fecha_inicio)
        "
      >
        Indica ambas fechas. El límite debe ser igual o posterior al inicio.
      </p>
      <div class="form-footer">
        <button class="btn btn-soft" type="button" (click)="cancel.emit()">Cancelar</button
        ><button class="btn btn-primary" type="submit">
          {{ editing ? 'Guardar cambios' : 'Crear proyecto' }}
        </button>
      </div>
    </form>
  `,
})
export class ProjectFormComponent implements OnChanges {
  @Input() clients: Cliente[] = [];
  @Input() editing: Proyecto | null = null;
  @Output() save = new EventEmitter<ProyectoPayload>();
  @Output() cancel = new EventEmitter<void>();
  submitted = false;
  model: ProyectoPayload = this.empty();
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['editing']) {
      this.submitted = false;
      this.model = this.editing
        ? {
            cliente: this.editing.cliente,
            titulo: this.editing.titulo,
            descripcion: this.editing.descripcion,
            estado: this.editing.estado,
            prioridad: this.editing.prioridad,
            fecha_inicio: this.editing.fecha_inicio,
            fecha_limite: this.editing.fecha_limite,
            avance_manual: this.editing.avance_manual,
          }
        : this.empty();
    }
  }
  private today(offset = 0): string {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  private empty(): ProyectoPayload {
    return {
      cliente: null,
      titulo: '',
      descripcion: '',
      estado: 'PENDIENTE',
      prioridad: 'MEDIA',
      fecha_inicio: this.today(),
      fecha_limite: this.today(30),
      avance_manual: null,
    };
  }
  submit(form: NgForm): void {
    this.submitted = true;
    if (form.invalid || this.model.fecha_limite < this.model.fecha_inicio || this.model.cliente === null)
      return;
    this.save.emit({
      ...this.model,
      avance_manual: this.model.estado === 'FINALIZADO' ? null : this.model.avance_manual,
    });
  }
}
