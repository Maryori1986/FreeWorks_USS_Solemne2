import { Component, OnInit } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { Cliente, ComentarioPayload, Entregable, EntregablePayload, Estado, Prioridad, Proyecto, ProyectoPayload, Resumen } from './core/models';
import { ProjectService } from './core/services/project.service';

@Component({selector:'app-root',standalone:false,templateUrl:'./app.component.html'})
export class AppComponent implements OnInit {
  projects:Proyecto[]=[];
  clients:Cliente[]=[];
  summary:Resumen={total:0,pendientes:0,en_progreso:0,finalizados:0,atrasados:0,avance_promedio:0,alertas:[]};
  selectedId:number|null=null;
  filterClient=''; filterStatus=''; filterPriority=''; filterDate=''; search=''; onlyAlerts=false;
  loading=true; saving=false; error=''; toast='';
  modalType:''|'project'|'delivery'|'comment'=''; editing:Proyecto|null=null;
  showNotifications=false; mobileMenu=false;

  constructor(private api:ProjectService) {}
  ngOnInit():void { this.refresh(); }
  get selected():Proyecto|null {return this.projects.find(p=>p.id===this.selectedId)||null;}
  get filtered():Proyecto[] {
    const q=this.search.toLocaleLowerCase('es').trim();
    return this.projects.filter(p=>(!this.filterClient||p.cliente===Number(this.filterClient)) &&
      (!this.filterStatus||p.estado_visual===this.filterStatus) &&
      (!this.filterPriority||p.prioridad===this.filterPriority) &&
      (!this.filterDate||p.fecha_limite<=this.filterDate) && (!this.onlyAlerts||p.tiene_alerta) &&
      (!q || [p.titulo,p.descripcion,p.nombre_cliente,...p.entregables.flatMap(d=>[d.titulo,d.descripcion,d.archivo_simulado])].some(v=>v.toLocaleLowerCase('es').includes(q))));
  }
  get filtersActive():boolean {return !!(this.filterClient||this.filterStatus||this.filterPriority||this.filterDate||this.search||this.onlyAlerts);}
  get pctInProgress():number {return this.summary.total?Math.round(100*this.summary.en_progreso/this.summary.total):0;}
  get pctFinished():number {return this.summary.total?Math.round(100*this.summary.finalizados/this.summary.total):0;}
  get pctPending():number {return this.summary.total?Math.round(100*this.summary.pendientes/this.summary.total):0;}
  get pctLate():number {return this.summary.total?Math.round(100*this.summary.atrasados/this.summary.total):0;}

  refresh(keepSelection=true):void {
    this.loading=true;this.error='';
    forkJoin({projects:this.api.getProjects(),clients:this.api.getClients(),summary:this.api.getSummary()}).subscribe({
      next:data=>{this.projects=data.projects;this.clients=data.clients;this.summary=data.summary;
        if(!keepSelection||!this.projects.some(p=>p.id===this.selectedId))this.selectedId=this.projects[0]?.id??null;
        this.loading=false;this.saving=false;},
      error:(err:Error)=>{this.error=err.message;this.loading=false;this.saving=false;}
    });
  }
  showToast(message:string):void {this.toast=message;setTimeout(()=>{if(this.toast===message)this.toast='';},4400);}
  resetFilters():void {this.search='';this.filterClient='';this.filterStatus='';this.filterPriority='';this.filterDate='';this.onlyAlerts=false;}
  showAll():void {this.resetFilters();this.showNotifications=false;this.mobileMenu=false;}
  showDelayed():void {this.resetFilters();this.onlyAlerts=true;this.mobileMenu=false;}
  openProject(project:Proyecto|null=null):void {this.editing=project;this.modalType='project';}
  openDelivery():void {if(this.selected)this.modalType='delivery';}
  openComment():void {if(this.selected)this.modalType='comment';}
  closeModal():void {this.modalType='';this.editing=null;}
  private handleAction<T>(request:Observable<T>, message:string, callback?:(x:T)=>void):void {
    this.saving=true;
    request.subscribe({next:(result:T)=>{this.closeModal();callback?.(result);this.showToast(message);this.refresh();},
       error:(error:Error)=>{this.saving=false;this.showToast(error.message);}});
  }
  saveProject(payload:ProyectoPayload):void {
    if(this.saving)return;
    const editingId=this.editing?.id;
    const request=editingId?this.api.updateProject(editingId,payload):this.api.createProject(payload);
    this.handleAction(request,editingId?'Proyecto actualizado correctamente':'Proyecto creado correctamente',(p:Proyecto)=>{this.selectedId=p.id;this.resetFilters();});
  }
  saveDelivery(payload:EntregablePayload):void {if(!this.saving)this.handleAction(this.api.addDelivery(payload),'Entregable registrado');}
  saveComment(payload:ComentarioPayload):void {if(!this.saving)this.handleAction(this.api.addComment(payload),'Comentario registrado');}
  setStatus(value:Estado):void {if(this.selected&&!this.saving){
    // Un proyecto finalizado con avance manual inferior a 100 requiere ajustar avance.
    const change=value==='FINALIZADO'?{estado:value,avance_manual:100}:{estado:value};
    this.handleAction(this.api.updateAdvance(this.selected.id,change),'Estado actualizado');
  }}
  saveAdvance(progress:number):void {if(this.selected&&!this.saving && Number.isFinite(progress))
    this.handleAction(this.api.updateAdvance(this.selected.id,{avance_manual:progress}),'Progreso manual guardado');}
  resetAdvance():void {if(this.selected&&!this.saving)
    this.handleAction(this.api.updateAdvance(this.selected.id,{avance_manual:null}),'Progreso automático restaurado');}
  toggleDelivery(d:Entregable):void {if(!this.saving)
    this.handleAction(this.api.markDelivery(d.id,!d.entregado),'Entregable actualizado');}
  deleteSelected():void {if(this.selected&&!this.saving&&confirm(`¿Eliminar definitivamente el proyecto “${this.selected.titulo}” y sus entregables?`)){
    const id=this.selected.id;this.selectedId=null;
    this.handleAction(this.api.deleteProject(id),'Proyecto eliminado');
  }}
  alertSelect(id:number):void {this.selectedId=id;this.showNotifications=false;this.resetFilters();}
}
