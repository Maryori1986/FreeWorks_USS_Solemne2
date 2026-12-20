import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { Entregable, Estado, Proyecto } from '../../core/models';

@Component({
  selector: 'app-project-detail',
  standalone: false,
  template: `
    <section class="detail-content" *ngIf="project">
      <div class="detail-eyebrow">
        <span class="chip-id">FW—{{ project.id.toString().padStart(3, '0') }}</span
        ><span [class]="'status-chip ' + project.estado_visual.toLowerCase()"
          >● {{ statusLabel(project.estado_visual) }}</span
        >
      </div>
      <div class="detail-main-title">
        <h2>{{ project.titulo }}</h2>
        <button class="icon-button" type="button" title="Editar proyecto" (click)="editProject.emit()">
          ✎
        </button>
      </div>
      <p class="detail-description">{{ project.descripcion }}</p>
      <div class="detail-fields">
        <div>
          <small>CLIENTE</small><strong>{{ project.nombre_cliente }}</strong>
        </div>
        <div>
          <small>PRIORIDAD</small><strong>{{ project.prioridad | titlecase }}</strong>
        </div>
        <div>
          <small>FECHA LÍMITE</small><strong>{{ project.fecha_limite | date: 'dd/MM/yyyy' }}</strong>
        </div>
      </div>
      <div class="subsection">
        <div class="section-header">
          <h3>Avance del proyecto</h3>
          <span class="mini-tag">{{ project.avance_manual === null ? 'Automático' : 'Manual' }}</span>
        </div>
        <div class="progress-overview">
          <div
            class="progress-ring small"
            [style.background]="ringBackground(project.porcentaje_avance)"
          >
            <div>{{ project.porcentaje_avance }}%</div>
          </div>
          <div class="progress-info">
            <b>{{ project.porcentaje_calculado }}% por entregables</b>
            <p>{{ doneCount() }} de {{ project.entregables.length }} entregables completados</p>
          </div>
        </div>
        <div class="two-fields">
          <label
            >Estado manual<select
              class="input"
              [ngModel]="project.estado"
              (ngModelChange)="statusUpdate.emit($event)"
            >
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_PROGRESO">En progreso</option>
              <option value="FINALIZADO">Finalizado</option>
              <option value="ATRASADO">Atrasado</option>
            </select></label
          >
          <label
            >Avance manual (%)<input
              class="input"
              [disabled]="project.estado === 'FINALIZADO'"
              type="number"
              min="0"
              max="100"
              [(ngModel)]="manualProgress"
          /></label>
        </div>
        <p class="form-hint" *ngIf="project.estado_visual !== project.estado">
          El plazo venció. Para quitar el atraso, actualiza la fecha límite o finaliza el proyecto.
        </p>
        <p class="form-hint" *ngIf="project.estado === 'FINALIZADO'">
          Al reabrir el proyecto se recupera el avance por entregables.
        </p>
        <div class="detail-actions" *ngIf="project.estado !== 'FINALIZADO'">
          <button
            class="btn btn-soft btn-sm"
            type="button"
            (click)="saveProgress.emit(manualProgress)"
            [disabled]="
              manualProgress == null ||
              manualProgress < 0 ||
              manualProgress > 100 ||
              manualProgress % 1 !== 0
            "
          >
            Guardar avance</button
          ><button class="btn btn-text btn-sm" type="button" (click)="resetProgress.emit()">
            Usar cálculo automático
          </button>
        </div>
      </div>
      <div class="subsection">
        <div class="section-header">
          <h3>
            Entregables <span class="count">{{ project.entregables.length }}</span>
          </h3>
          <button class="btn btn-link btn-sm" type="button" (click)="newDelivery.emit()">
            ＋ Agregar
          </button>
        </div>
        <div class="deliveries" *ngIf="project.entregables.length; else emptyDelivery">
          <label class="delivery" *ngFor="let d of project.entregables"
            ><input type="checkbox" [checked]="d.entregado" (change)="toggleDelivery.emit(d)" /><span
              class="delivery-data"
              ><strong [class.struck]="d.entregado">{{ d.titulo }}</strong
              ><small>{{ d.descripcion }}</small
              ><span *ngIf="d.archivo_simulado" class="file-pill">▧ {{ d.archivo_simulado }}</span></span
            ><span class="delivery-date" [class.overdue]="d.atrasado"
              >{{ d.atrasado ? 'Vencido · ' : '' }}{{ d.fecha_entrega | date: 'dd/MM/yy' }}</span
            ></label
          >
        </div>
        <ng-template #emptyDelivery><div class="empty-mini">Sin entregables todavía.</div></ng-template>
      </div>
      <div class="subsection comments-area">
        <div class="section-header">
          <h3>
            Comentarios del cliente <span class="count">{{ project.comentarios.length }}</span>
          </h3>
          <button class="btn btn-link btn-sm" (click)="newComment.emit()">＋ Comentar</button>
        </div>
        <div *ngFor="let c of project.comentarios" class="comment">
          <span class="avatar">{{ c.autor.charAt(0) }}</span>
          <div>
            <div class="comment-title">
              <b>{{ c.autor }}</b
              ><small>{{ c.fecha | date: 'dd MMM' }}</small>
            </div>
            <p>{{ c.texto }}</p>
          </div>
        </div>
        <div *ngIf="project.comentarios.length === 0" class="empty-mini">Aún no hay comentarios.</div>
      </div>
    </section>
  `,
})
export class ProjectDetailComponent implements OnChanges {
  @Input({ required: true }) project!: Proyecto;
  @Output() statusUpdate = new EventEmitter<Estado>();
  @Output() saveProgress = new EventEmitter<number>();
  @Output() resetProgress = new EventEmitter<void>();
  @Output() toggleDelivery = new EventEmitter<Entregable>();
  @Output() newDelivery = new EventEmitter<void>();
  @Output() newComment = new EventEmitter<void>();
  @Output() editProject = new EventEmitter<void>();
  manualProgress = 0;
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['project'] && this.project) this.manualProgress = this.project.porcentaje_avance;
  }
  doneCount(): number {
    return this.project.entregables.filter((e) => e.entregado).length;
  }
  ringBackground(n: number): string {
    return `conic-gradient(#3265f6 ${n}%, #e7eaf4 ${n}% 100%)`;
  }
  statusLabel(value: string): string {
    return (
      (
        {
          PENDIENTE: 'Pendiente',
          EN_PROGRESO: 'En progreso',
          FINALIZADO: 'Finalizado',
          ATRASADO: 'Atrasado',
        } as Record<string, string>
      )[value] || value
    );
  }
}
