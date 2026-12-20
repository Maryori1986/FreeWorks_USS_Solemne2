export type Estado = 'PENDIENTE' | 'EN_PROGRESO' | 'FINALIZADO' | 'ATRASADO';
export type Prioridad = 'ALTA' | 'MEDIA' | 'BAJA';
export interface Cliente { id: number; nombre: string; email: string; }
export interface Entregable {
  id: number; proyecto: number; titulo: string; descripcion: string; fecha_entrega: string;
  archivo_simulado: string; entregado: boolean; atrasado: boolean;
}
export interface Comentario { id: number; proyecto: number; autor: string; texto: string; fecha: string; }
export interface Proyecto {
  id: number; cliente: number; nombre_cliente: string; titulo: string; descripcion: string;
  estado: Estado; estado_visual: Estado; prioridad: Prioridad; fecha_inicio: string;
  fecha_limite: string; avance_manual: number | null; porcentaje_calculado: number;
  porcentaje_avance: number; tiene_alerta: boolean; entregables: Entregable[];
  comentarios: Comentario[]; creado_en: string;
}
export interface ProyectoPayload {
  cliente: number | null; titulo: string; descripcion: string; estado: Estado;
  prioridad: Prioridad; fecha_inicio: string; fecha_limite: string; avance_manual: number | null;
}
export interface EntregablePayload {
  proyecto: number; titulo: string; descripcion: string; fecha_entrega: string;
  archivo_simulado: string; entregado: boolean;
}
export interface ComentarioPayload { proyecto: number; autor: string; texto: string; }
export interface Alerta { proyecto_id: number; proyecto: string; cliente: string; mensaje: string; fecha_limite: string; }
export interface Resumen {
  total: number; pendientes: number; en_progreso: number; finalizados: number;
  atrasados: number; avance_promedio: number; alertas: Alerta[];
}
