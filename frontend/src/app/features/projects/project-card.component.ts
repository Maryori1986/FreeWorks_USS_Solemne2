import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Proyecto } from '../../core/models';

@Component({selector:'app-project-card', standalone:false, template:`
  <button class="project-card" type="button" [class.is-selected]="selected" (click)="select.emit(project.id)">
    <div class="card-line"><span class="project-icon" [class.icon-high]="project.prioridad==='ALTA'">{{project.titulo.charAt(0)}}</span>
      <span class="card-text"><strong>{{project.titulo}}</strong><small>{{project.nombre_cliente}}</small></span>
      <span class="priority" [class.high]="project.prioridad==='ALTA'" [class.low]="project.prioridad==='BAJA'">{{project.prioridad | lowercase}}</span>
    </div>
    <p class="card-desc">{{project.descripcion}}</p>
    <div class="card-meta"><span [class]="'status-chip '+project.estado_visual.toLowerCase()">● {{label(project.estado_visual)}}</span><span class="due-date" [class.date-overdue]="project.tiene_alerta">{{project.fecha_limite | date:'dd MMM yyyy'}}</span></div>
    <div class="progress-line"><div [style.width.%]="project.porcentaje_avance"></div></div>
    <div class="progress-label"><span>{{project.entregables.length}} entregables</span><strong>{{project.porcentaje_avance}}%</strong></div>
  </button>
`})
export class ProjectCardComponent {
 @Input({required:true}) project!:Proyecto;
 @Input() selected=false;
 @Output() select=new EventEmitter<number>();
 label(value:string):string {return ({PENDIENTE:'Pendiente', EN_PROGRESO:'En progreso', FINALIZADO:'Finalizado', ATRASADO:'Atrasado'} as Record<string,string>)[value]||value;}
}
