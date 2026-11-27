import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, forkJoin, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Enlace,
  ESTADISTICAS,
  Estadistica,
  EXPERIENCIAS,
  Experiencia,
  Hito,
  HITOS,
  Proyecto,
  PROYECTOS,
  VIDEOS,
  Video,
} from '../data/portafolio';

export type Recurso = 'proyectos' | 'experiencia' | 'social/estadisticas' | 'social/hitos' | 'social/videos';

export interface ImagenApi {
  id: number;
  imagen: string;
  alt: string;
  orden: number;
}

export interface ProyectoApi {
  id: number;
  slug: string;
  titulo: string;
  resumen: string;
  descripcion: string;
  stack: string[];
  plataformas: string;
  arbol: string[];
  enlaces: Enlace[];
  imagenes: ImagenApi[];
  orden: number;
}

export interface VideoApi {
  id: number;
  youtube_id: string;
  titulo: string;
  descripcion: string;
}

function aProyecto(p: ProyectoApi): Proyecto {
  return {
    slug: p.slug,
    titulo: p.titulo,
    resumen: p.resumen,
    descripcion: p.descripcion,
    stack: p.stack,
    plataformas: p.plataformas || undefined,
    capturas: p.imagenes.map(i => ({ src: i.imagen, alt: i.alt || `Captura de ${p.titulo}` })),
    arbol: p.arbol.length ? p.arbol : undefined,
    enlaces: p.enlaces,
  };
}

/**
 * contenido público del portafolio, arranca con los datos de `portafolio.ts` (los del prerender
 * y respaldo si el backend no responde) y después se reemplaza con los de la API
 */
@Injectable({ providedIn: 'root' })
export class Contenido {
  private http = inject(HttpClient);
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  private api = `${environment.apiUrl}/api`;

  proyectos = signal<Proyecto[]>(PROYECTOS);
  experiencias = signal<Experiencia[]>(EXPERIENCIAS);
  estadisticas = signal<Estadistica[]>(ESTADISTICAS);
  hitos = signal<Hito[]>(HITOS);
  videos = signal<Video[]>(VIDEOS);

  constructor() {
    if (this.enNavegador) this.recargar();
  }

  recargar(): void {
    const leer = <T>(recurso: Recurso) => this.listar<T>(recurso).pipe(catchError(() => of(null)));

    forkJoin({
      proyectos: leer<ProyectoApi>('proyectos'),
      experiencias: leer<Experiencia>('experiencia'),
      estadisticas: leer<Estadistica>('social/estadisticas'),
      hitos: leer<Hito>('social/hitos'),
      videos: leer<VideoApi>('social/videos'),
    }).subscribe(datos => {
      if (datos.proyectos) this.proyectos.set(datos.proyectos.map(aProyecto));
      if (datos.experiencias) this.experiencias.set(datos.experiencias);
      if (datos.estadisticas) this.estadisticas.set(datos.estadisticas);
      if (datos.hitos) this.hitos.set(datos.hitos);
      if (datos.videos) {
        this.videos.set(datos.videos.map(v => ({ id: v.youtube_id, titulo: v.titulo, descripcion: v.descripcion })));
      }
    });
  }

  listar<T>(recurso: Recurso): Observable<T[]> {
    return this.http.get<T[]>(`${this.api}/${recurso}/`);
  }

  crear<T>(recurso: Recurso, datos: object): Observable<T> {
    return this.http.post<T>(`${this.api}/${recurso}/`, datos);
  }

  actualizar<T>(recurso: Recurso, id: number, datos: object): Observable<T> {
    return this.http.patch<T>(`${this.api}/${recurso}/${id}/`, datos);
  }

  borrar(recurso: Recurso, id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${recurso}/${id}/`);
  }

  reordenar<T>(recurso: Recurso, ids: number[]): Observable<T[]> {
    return this.http.post<T[]>(`${this.api}/${recurso}/reordenar/`, { ids });
  }

  subirImagen(proyecto: number, archivo: File): Observable<ProyectoApi> {
    const datos = new FormData();
    datos.append('imagen', archivo);
    return this.http.post<ProyectoApi>(`${this.api}/proyectos/${proyecto}/imagenes/`, datos);
  }

  borrarImagen(proyecto: number, imagen: number): Observable<ProyectoApi> {
    return this.http.delete<ProyectoApi>(`${this.api}/proyectos/${proyecto}/imagenes/${imagen}/`);
  }
}

export interface ErroresApi {
  general: string;
  campos: Record<string, string>;
}

/** convierte un error de la API en mensajes para mostrar junto a cada campo */
export function leerErrores(error: HttpErrorResponse): ErroresApi {
  if (error.status === 0) {
    return { general: 'No se pudo conectar con el servidor.', campos: {} };
  }
  if (error.status === 403) {
    return { general: 'No tienes permiso para hacer esto.', campos: {} };
  }
  if (error.status !== 400 || typeof error.error !== 'object' || error.error === null) {
    return { general: 'Algo salió mal en el servidor. Inténtalo de nuevo.', campos: {} };
  }

  const campos: Record<string, string> = {};
  for (const [campo, valor] of Object.entries(error.error)) {
    campos[campo] = aplanar(valor);
  }
  const { non_field_errors, detail, ...resto } = campos;
  const general = non_field_errors || detail || (Object.keys(resto).length ? 'Revisa los campos marcados.' : '');
  return { general, campos: resto };
}

function aplanar(valor: unknown): string {
  if (Array.isArray(valor)) return [...new Set(valor.map(aplanar))].filter(Boolean).join(' ');
  if (valor && typeof valor === 'object') return aplanar(Object.values(valor));
  return String(valor ?? '');
}
