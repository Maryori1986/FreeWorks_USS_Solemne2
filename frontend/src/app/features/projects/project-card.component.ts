import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Proyecto } from '../../core/models';

@Component({
  selector: 'app-project-card',
  standalone: false,
  template: ` <button class="row grid" (click)="select.emit(project.id)">
    <span class="name">
      <span class="mark m{{ project.cliente % 5 }}">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path [attr.d]="marks[project.cliente % 5]" fill="currentColor" fill-rule="evenodd" />
        </svg>
      </span>
      <span class="clip"
        ><strong>{{ project.titulo }}</strong
        ><small>{{ project.nombre_cliente }}</small></span
      >
    </span>
    <span class="pill {{ project.estado_visual }}">{{ labels[project.estado_visual] }}</span>
    <span class="priority {{ project.prioridad }}"><i></i>{{ project.prioridad | titlecase }}</span>
    <span class="meter"
      ><span><i [style.width.%]="project.porcentaje_avance"></i></span
      >{{ project.porcentaje_avance }}%</span
    >
    <span class="deadline" [class.late]="project.estado_visual === 'ATRASADO'">{{
      project.fecha_limite | date: 'dd MMM yyyy'
    }}</span>
    <span class="arrow" aria-hidden="true">›</span>
  </button>`,
})
export class ProjectCardComponent {
  @Input({ required: true }) project!: Proyecto;
  @Output() select = new EventEmitter<number>();
  labels = {
    PENDIENTE: 'Pendiente',
    EN_PROGRESO: 'En progreso',
    FINALIZADO: 'Finalizado',
    ATRASADO: 'Atrasado',
  };
  marks = [
    'M4 6H15V17H4ZM17 6H28V17A11 11 0 0 1 17 6M4 19H15V30A11 11 0 0 1 4 19M17 19H28V30H17Z',
    'M16 1L19 12L30 16L19 20L16 31L12 20L1 16L12 12Z',
    'M1 26L13 5H20L8 26ZM11 26L21.5 8L31 26H24L21 20L18 26Z',
    'M16 2L30 10L16 18L2 10ZM2 15L16 23L30 15V22L16 30L2 22Z',
    'M16 2A14 14 0 1 0 30 16H16ZM20 2V12H30A12 12 0 0 0 20 2',
  ];
}
