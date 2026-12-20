import { ChangeDetectorRef, Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import {
  Cliente,
  ComentarioPayload,
  Entregable,
  EntregablePayload,
  Estado,
  Prioridad,
  Proyecto,
  ProyectoPayload,
  Resumen,
} from './core/models';
import { ProjectService } from './core/services/project.service';

@Component({ selector: 'app-root', standalone: false, templateUrl: './app.component.html' })
export class AppComponent implements OnInit {
  projects: Proyecto[] = [];
  clients: Cliente[] = [];
  summary: Resumen = {
    total: 0,
    pendientes: 0,
    en_progreso: 0,
    finalizados: 0,
    atrasados: 0,
    avance_promedio: 0,
    alertas: [],
  };
  selectedId: number | null = null;
  filterClient = '';
  filterStatus = '';
  filterPriority = '';
  filterDate = '';
  search = '';
  onlyAlerts = false;
  loading = true;
  saving = false;
  error = '';
  toast = '';
  modalType: '' | 'project' | 'delivery' | 'comment' = '';
  editing: Proyecto | null = null;

  @ViewChild('details') details!: ElementRef<HTMLDialogElement>;
  @ViewChild('editor') editor!: ElementRef<HTMLDialogElement>;
  @ViewChild('alerts') alerts!: ElementRef<HTMLDialogElement>;
  view = 'Resumen';
  views = ['Resumen', 'Proyectos', 'Entregables'];
  today = new Date();
  filters = false;
  sort = 'default';
  failed = false;
  labels: Record<Estado, string> = {
    EN_PROGRESO: 'En progreso',
    FINALIZADO: 'Finalizado',
    PENDIENTE: 'Pendiente',
    ATRASADO: 'Atrasado',
  };
  states = Object.keys(this.labels) as Estado[];
  colors = ['#3265f6', '#17b68e', '#ffb546', '#f36568'];
  get counts() {
    return [
      this.summary.en_progreso,
      this.summary.finalizados,
      this.summary.pendientes,
      this.summary.atrasados,
    ];
  }
  get chart() {
    if (!this.summary.total) return 'none';
    let start = 0;
    const stops: string[] = [];
    this.counts.forEach((count, i) => {
      if (!count) return;
      const end = start + (360 * count) / this.summary.total;
      const gap = Math.min(1.4, (end - start) / 5);
      stops.push(
        this.colors[i] + ' ' + (start + gap) + 'deg ' + (end - gap) + 'deg',
        'white ' + (end - gap) + 'deg ' + (end + gap) + 'deg',
      );
      start = end;
    });
    return 'conic-gradient(' + stops.join(',') + ')';
  }
  get deliveries() {
    return this.projects
      .flatMap((project) => project.entregables.map((item) => ({ item, project })))
      .sort((a, b) => a.item.fecha_entrega.localeCompare(b.item.fecha_entrega));
  }
  get upcoming() {
    return this.deliveries.filter((d) => !d.item.entregado && !d.item.atrasado).slice(0, 3);
  }
  get completed() {
    return this.deliveries.filter((d) => d.item.entregado).length;
  }
  get listedDeliveries() {
    const matches = new Set(this.filtered.map((p) => p.id));
    const q = this.search.toLocaleLowerCase('es').trim();
    return this.deliveries.filter(
      ({ project, item }) =>
        matches.has(project.id) &&
        (!this.onlyAlerts || item.atrasado) &&
        [
          project.titulo,
          project.nombre_cliente,
          project.descripcion,
          item.titulo,
          item.descripcion,
          item.archivo_simulado,
        ].some((v) => v.toLocaleLowerCase('es').includes(q)),
    );
  }
  navigate(view: string) {
    this.view = view;
    this.resetFilters();
    this.filters = false;
    window.scrollTo(0, 0);
  }
  byState(state: Estado) {
    this.navigate('Proyectos');
    this.filterStatus = state;
    this.filters = true;
  }
  showDetail(id: number) {
    this.alerts.nativeElement.close();
    this.selectedId = id;
    this.details.nativeElement.showModal();
    this.details.nativeElement.scrollTop = 0;
  }
  openForm(type: 'project' | 'delivery' | 'comment') {
    this.toast = '';
    this.modalType = type;
    this.editor.nativeElement.showModal();
  }
  closeDetail() {
    this.selectedId = null;
  }

  constructor(
    private api: ProjectService,
    private cd: ChangeDetectorRef,
  ) {}
  ngOnInit(): void {
    this.refresh();
  }
  get selected(): Proyecto | null {
    return this.projects.find((p) => p.id === this.selectedId) || null;
  }
  get filtered(): Proyecto[] {
    const q = this.search.toLocaleLowerCase('es').trim();
    return this.projects
      .filter(
        (p) =>
          (!this.filterClient || p.cliente === Number(this.filterClient)) &&
          (!this.filterStatus || p.estado_visual === this.filterStatus) &&
          (!this.filterPriority || p.prioridad === this.filterPriority) &&
          (!this.filterDate || p.fecha_limite <= this.filterDate) &&
          (!this.onlyAlerts || p.tiene_alerta) &&
          (!q ||
            [
              p.titulo,
              p.descripcion,
              p.nombre_cliente,
              ...p.entregables.flatMap((d) => [d.titulo, d.descripcion, d.archivo_simulado]),
            ].some((v) => v.toLocaleLowerCase('es').includes(q))),
      )
      .sort((a, b) => {
        if (this.sort === 'title') return a.titulo.localeCompare(b.titulo, 'es');
        if (this.sort === 'progress') return b.porcentaje_avance - a.porcentaje_avance;
        if (this.sort === 'date') return a.fecha_limite.localeCompare(b.fecha_limite);
        const rank = { ATRASADO: 0, EN_PROGRESO: 1, PENDIENTE: 2, FINALIZADO: 3 };
        return rank[a.estado_visual] - rank[b.estado_visual];
      });
  }
  get filtersActive(): boolean {
    return !!(
      this.filterClient ||
      this.filterStatus ||
      this.filterPriority ||
      this.filterDate ||
      this.search ||
      this.onlyAlerts ||
      this.sort !== 'default'
    );
  }
  refresh(): void {
    this.loading = true;
    this.error = '';
    forkJoin({
      projects: this.api.getProjects(),
      clients: this.api.getClients(),
      summary: this.api.getSummary(),
    }).subscribe({
      next: (data) => {
        this.projects = data.projects;
        this.clients = data.clients;
        this.summary = data.summary;

        if (!this.filtered.some((p) => p.id === this.selectedId)) {
          this.details.nativeElement.close();
          this.selectedId = null;
        }
        this.today = new Date();
        this.cd.markForCheck();
        this.loading = false;
        this.saving = false;
      },
      error: (err: Error) => {
        this.cd.markForCheck();
        this.error = err.message;
        this.loading = false;
        this.saving = false;
      },
    });
  }
  showToast(message: string, failed = false): void {
    this.failed = failed;
    this.toast = message;
    this.cd.markForCheck();
    setTimeout(() => {
      if (this.toast === message) this.toast = '';
      this.cd.markForCheck();
    }, 4400);
  }
  resetFilters(): void {
    this.search = '';
    this.filterClient = '';
    this.filterStatus = '';
    this.filterPriority = '';
    this.filterDate = '';
    this.onlyAlerts = false;
    this.sort = 'default';
  }
  openProject(project: Proyecto | null = null): void {
    this.editing = project;
    this.openForm('project');
  }
  openDelivery(): void {
    if (this.selected) this.openForm('delivery');
  }
  openComment(): void {
    if (this.selected) this.openForm('comment');
  }
  closeModal(): void {
    this.editor.nativeElement.close();
    this.modalType = '';
    this.editing = null;
  }
  private handleAction<T>(request: Observable<T>, message: string, callback?: (x: T) => void): void {
    this.saving = true;
    request.subscribe({
      next: (result: T) => {
        this.closeModal();
        callback?.(result);
        this.showToast(message);
        this.refresh();
      },
      error: (error: Error) => {
        this.saving = false;
        this.showToast(error.message, true);
      },
    });
  }
  saveProject(payload: ProyectoPayload): void {
    if (this.saving) return;
    const editingId = this.editing?.id;
    const request = editingId
      ? this.api.updateProject(editingId, payload)
      : this.api.createProject(payload);
    this.handleAction(
      request,
      editingId ? 'Proyecto actualizado correctamente' : 'Proyecto creado correctamente',
      (p: Proyecto) => {
        if (!editingId) {
          this.navigate('Proyectos');
        }
        this.selectedId = p.id;
      },
    );
  }
  saveDelivery(payload: EntregablePayload): void {
    if (!this.saving) this.handleAction(this.api.addDelivery(payload), 'Entregable registrado');
  }
  saveComment(payload: ComentarioPayload): void {
    if (!this.saving) this.handleAction(this.api.addComment(payload), 'Comentario registrado');
  }
  setStatus(value: Estado): void {
    if (this.selected && !this.saving) {
      // Un proyecto finalizado con avance manual inferior a 100 requiere ajustar avance.
      const change = value === 'FINALIZADO' ? { estado: value, avance_manual: 100 } : { estado: value };
      this.handleAction(this.api.updateAdvance(this.selected.id, change), 'Estado actualizado');
    }
  }
  saveAdvance(progress: number): void {
    if (this.selected && !this.saving && Number.isFinite(progress))
      this.handleAction(
        this.api.updateAdvance(this.selected.id, { avance_manual: progress }),
        'Progreso manual guardado',
      );
  }
  resetAdvance(): void {
    if (this.selected && !this.saving)
      this.handleAction(
        this.api.updateAdvance(this.selected.id, { avance_manual: null }),
        'Progreso automático restaurado',
      );
  }
  toggleDelivery(d: Entregable): void {
    if (!this.saving)
      this.handleAction(this.api.markDelivery(d.id, !d.entregado), 'Entregable actualizado');
  }
  deleteSelected(): void {
    if (
      this.selected &&
      !this.saving &&
      confirm(`¿Eliminar definitivamente el proyecto “${this.selected.titulo}” y sus entregables?`)
    ) {
      const id = this.selected.id;
      this.details.nativeElement.close();
      this.handleAction(this.api.deleteProject(id), 'Proyecto eliminado');
    }
  }
}
