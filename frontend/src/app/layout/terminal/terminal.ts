import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Contenido } from '../../core/services/contenido';
import { Theme } from '../../core/services/tema/theme';

interface Linea {
  tipo: 'cmd' | 'salida' | 'error';
  texto: string;
}

const AYUDA = [
  'ayuda         muestra esta lista',
  'quien         quién soy',
  'proyectos     lista mis proyectos',
  'canal         los números de mi canal',
  'ir <sección>  inicio, proyectos, experiencia, canal, patrocinadores',
  'tema          cambia entre claro y oscuro',
  'limpiar       borra la pantalla',
];

/**
 * terminal de prueba que sí responde, pensada para quien nunca ha usado una,
 * las sugerencias se pueden tocar sin escribir nada
 */
@Component({
  selector: 'app-terminal',
  templateUrl: './terminal.html',
  styleUrl: './terminal.css',
})
export class Terminal {
  private router = inject(Router);
  private tema = inject(Theme);
  private contenido = inject(Contenido);
  private salida = viewChild.required<ElementRef<HTMLElement>>('salida');

  readonly sugerencias = ['ayuda', 'quien', 'proyectos', 'canal', 'tema'];

  lineas = signal<Linea[]>([{ tipo: 'salida', texto: 'Hola. Esto es una terminal: escribe algo o toca un botón.' }]);
  private historial: string[] = [];
  private posicion = 0;

  ejecutar(entrada: string): void {
    const comando = entrada.trim();
    if (!comando) return;
    this.historial.push(comando);
    this.posicion = this.historial.length;

    if (['limpiar', 'clear'].includes(comando)) {
      this.lineas.set([]);
      return;
    }
    const respuesta = this.responder(comando);
    this.lineas.update(l => [...l, { tipo: 'cmd', texto: comando }, ...respuesta]);
    setTimeout(() => {
      const caja = this.salida().nativeElement;
      caja.scrollTop = caja.scrollHeight;
    });
  }

  private responder(comando: string): Linea[] {
    const [nombre, ...args] = comando.toLowerCase().split(/\s+/);
    const salida = (...textos: string[]): Linea[] => textos.map(texto => ({ tipo: 'salida', texto }));

    switch (nombre) {
      case 'ayuda':
      case 'help':
        return salida(...AYUDA);
      case 'quien':
      case 'whoami':
        return salida('xeyt: creo aplicaciones y hago videos de Linux en español.');
      case 'proyectos':
      case 'ls':
        return salida(...this.contenido.proyectos().map(p => `${p.titulo}/`));
      case 'canal':
        return salida(...this.contenido.estadisticas().map(e => `${e.valor} ${e.texto}`));
      case 'tema':
        this.tema.toggleTheme();
        return salida(`Tema ${this.tema.isDarkTheme ? 'oscuro' : 'claro'} activado.`);
      case 'ir':
      case 'cd':
        return this.ir(args[0]);
      case 'fastfetch':
      case 'neofetch':
        return salida('OS: CachyOS', 'WM: Hyprland', 'Terminal: foot', 'Shell: fish', 'Editor: VSCodium');
      case 'sudo':
        return [{ tipo: 'error', texto: 'xeyt dice: aquí no hay permisos de administrador para ti :)' }];
      case 'rm':
        return [{ tipo: 'error', texto: 'Buen intento. Esta página no se deja borrar.' }];
      default:
        return [{ tipo: 'error', texto: `No conozco "${nombre}". Prueba con: ayuda` }];
    }
  }

  private ir(destino: string | undefined): Linea[] {
    const rutas: Record<string, string> = {
      inicio: '/inicio',
      proyectos: '/proyectos',
      experiencia: '/experience',
      canal: '/social',
      patrocinadores: '/patrocinadores',
    };
    const ruta = destino ? rutas[destino] : undefined;
    if (!ruta) {
      return [{ tipo: 'error', texto: 'Secciones: inicio, proyectos, experiencia, canal, patrocinadores' }];
    }
    this.router.navigateByUrl(ruta);
    return [{ tipo: 'salida', texto: `Abriendo ${destino}...` }];
  }

  /** flechas arriba y abajo para recuperar comandos como en una terminal real */
  recorrer(evento: Event, paso: number, campo: HTMLInputElement): void {
    evento.preventDefault();
    this.posicion = Math.min(this.historial.length, Math.max(0, this.posicion + paso));
    campo.value = this.historial[this.posicion] ?? '';
  }
}
