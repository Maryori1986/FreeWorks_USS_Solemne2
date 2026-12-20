import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';
import { Cliente, Comentario, ComentarioPayload, Entregable, EntregablePayload, Proyecto, ProyectoPayload, Resumen } from '../models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly root = '/api';
  constructor(private http: HttpClient) {}

  private handleError(error: HttpErrorResponse): Observable<never> {
    const detail = error.error && typeof error.error === 'object'
      ? Object.entries(error.error as Record<string, unknown>).map(([k, v]) => `${k}: ${v}`).join(' · ')
      : '';
    return throwError(() => new Error(detail || 'No se pudo conectar con la API de FreeWorks. Comprueba que Django esté iniciado.'));
  }
  getProjects(): Observable<Proyecto[]> {
    return this.http.get<Proyecto[]>(`${this.root}/proyectos/`).pipe(catchError(this.handleError));
  }
  getClients(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.root}/clientes/`).pipe(catchError(this.handleError));
  }
  getSummary(): Observable<Resumen> {
    return this.http.get<Resumen>(`${this.root}/resumen/`).pipe(catchError(this.handleError));
  }
  createProject(payload: ProyectoPayload): Observable<Proyecto> {
    return this.http.post<Proyecto>(`${this.root}/proyectos/`, payload).pipe(catchError(this.handleError));
  }
  updateProject(id: number, payload: Partial<ProyectoPayload>): Observable<Proyecto> {
    return this.http.patch<Proyecto>(`${this.root}/proyectos/${id}/`, payload).pipe(catchError(this.handleError));
  }
  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.root}/proyectos/${id}/`).pipe(catchError(this.handleError));
  }
  updateAdvance(id: number, change: { estado?: string; avance_manual?: number | null }): Observable<Proyecto> {
    return this.http.patch<Proyecto>(`${this.root}/proyectos/${id}/avance/`, change).pipe(catchError(this.handleError));
  }
  addDelivery(payload: EntregablePayload): Observable<Entregable> {
    return this.http.post<Entregable>(`${this.root}/entregables/`, payload).pipe(catchError(this.handleError));
  }
  markDelivery(id: number, delivered: boolean): Observable<Entregable> {
    return this.http.patch<Entregable>(`${this.root}/entregables/${id}/`, { entregado: delivered }).pipe(catchError(this.handleError));
  }
  addComment(payload: ComentarioPayload): Observable<Comentario> {
    return this.http.post<Comentario>(`${this.root}/comentarios/`, payload).pipe(catchError(this.handleError));
  }
}
