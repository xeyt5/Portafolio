export const REDES = {
  github: 'https://github.com/xeyt5',
  youtube: 'https://www.youtube.com/@xxeyt',
};

export interface Estadistica {
  valor: string;
  texto: string;
  color: string;
}

/** datos públicos del canal, consultados en noviembre de 2026 */
export const ESTADISTICAS: Estadistica[] = [
  { valor: '20K', texto: 'suscriptores en YouTube', color: 'c-red' },
  { valor: '3M+', texto: 'vistas en total', color: 'c-yellow' },
  { valor: '163', texto: 'videos publicados', color: 'c-teal' },
];

export interface Enlace {
  texto: string;
  url: string;
}

export interface Proyecto {
  slug: string;
  titulo: string;
  resumen: string;
  descripcion: string;
  stack: string[];
  plataformas?: string;
  licencia?: string;
  capturas: { src: string; alt: string }[];
  /** listado de carpetas para los proyectos que no tienen capturas */
  arbol?: string[];
  enlaces: Enlace[];
}

export const PROYECTOS: Proyecto[] = [
  {
    slug: 'convertxyt',
    titulo: 'convertxyt',
    resumen: 'Baja videos y música, y cambia el formato de tus archivos',
    descripcion:
      'Un programa para tu computadora que descarga videos y música, y convierte archivos a otro formato, uno por uno o muchos a la vez. Se instala en Linux y Windows, y te avisa solo cuando hay una versión nueva.',
    stack: ['Tauri', 'Rust', 'React', 'TypeScript', 'yt-dlp', 'ffmpeg'],
    plataformas: 'Linux y Windows',
    licencia: 'MIT',
    capturas: [
      { src: 'capturas/convertxyt-descargar.webp', alt: 'Pestaña Descargar de convertxyt, con URL, calidad, perfil y destino' },
      { src: 'capturas/convertxyt-convertir.webp', alt: 'Pestaña Convertir de convertxyt' },
      { src: 'capturas/convertxyt-audio.webp', alt: 'Pestaña Audio de convertxyt' },
    ],
    enlaces: [
      { texto: 'Descargar gratis', url: 'https://github.com/xeyt5/convertxyt/releases/latest' },
      { texto: 'Ver el código', url: 'https://github.com/xeyt5/convertxyt' },
    ],
  },
  {
    slug: 'portafolio',
    titulo: 'portafolio',
    resumen: 'Esta misma página, hecha como un escritorio Linux',
    descripcion:
      'La página que estás viendo. Está hecha para parecerse a mi propio escritorio Linux: la barra de arriba te lleva a cada sección, y cada sección se abre como un espacio de trabajo con sus ventanas.',
    stack: ['Angular', 'TailwindCSS', 'Django', 'TypeScript'],
    capturas: [{ src: 'capturas/portafolio.webp', alt: 'Página de inicio de este portafolio' }],
    enlaces: [{ texto: 'Ver el código', url: 'https://github.com/xeyt5/Portafolio' }],
  },
  {
    slug: 'configs',
    titulo: 'configs',
    resumen: 'Los ajustes de mi escritorio Linux, para quien quiera copiarlos',
    descripcion: 'Los archivos con los que personalizo mi escritorio Linux: la barra, los colores, los fondos y la terminal. Están publicados para que cualquiera los pueda usar.',
    stack: ['Hyprland', 'Waybar', 'fastfetch', 'CSS'],
    capturas: [],
    arbol: ['fastfetch/', 'ranger/', 'starfish/', 'themes/', 'waybar/'],
    enlaces: [{ texto: 'Ver el código', url: 'https://github.com/xeyt5/configs' }],
  },
  {
    slug: 'blog-tecnologia',
    titulo: 'blog-tecnologia',
    resumen: 'Donde comparto lo que aprendo sobre Linux y programación',
    descripcion:
      'Un blog de tecnología donde comparto mis conocimientos sobre Linux, programación y desarrollo web. Construido con Angular y TailwindCSS para una experiencia de usuario fluida.',
    stack: ['Angular', 'TailwindCSS'],
    capturas: [],
    enlaces: [],
  },
  {
    slug: 'gestor-tareas',
    titulo: 'gestor-tareas',
    resumen: 'Una app para organizar el trabajo de cada día',
    descripcion:
      'Una aplicación de gestión de tareas que me ayuda a organizar mi trabajo diario. Desarrollada con Angular para el frontend y Django para el backend.',
    stack: ['Angular', 'Django'],
    capturas: [],
    enlaces: [],
  },
];

export interface Patrocinador {
  nombre: string;
  marca: string;
  descripcion: string;
  detalles: string[];
  imagen: string;
  alt: string;
  url: string;
  accion: string;
}

export const PATROCINADORES: Patrocinador[] = [
  {
    nombre: 'Explain',
    marca: 'Scrimba',
    descripcion: 'Haz cualquier pregunta y recibe al instante un video que te la explica.',
    detalles: ['Videos explicativos', 'Al instante'],
    imagen: 'marcas/scrimba.webp',
    alt: 'Explain de Scrimba: videos explicativos al instante para cualquier pregunta',
    url: 'https://scrimba.com/explain?via=xeyt',
    accion: 'Probar Explain',
  },
  {
    nombre: 'Monitor de 24.5 pulgadas',
    marca: 'UPERFECT',
    descripcion: 'Un monitor delgado con pantalla táctil, resolución 2K y 165 Hz, para trabajar o jugar.',
    detalles: ['2K', '165 Hz', 'Táctil', '24.5 pulgadas'],
    imagen: 'marcas/uperfect.webp',
    alt: 'Monitor UPERFECT de 24.5 pulgadas con soporte trasero',
    url: 'https://shop.uperfect.com/4s7Vf97',
    accion: 'Ver el monitor',
  },
];

export interface Video {
  id: string;
  titulo: string;
  descripcion: string;
}

/** los videos más vistos del canal */
export const VIDEOS: Video[] = [
  { id: 'eHnJi39TOYE', titulo: '10 cosas que DEBES hacer después de instalar Linux (sí o sí)', descripcion: '238K vistas' },
  { id: 'eVxFqq_3IQg', titulo: 'Conceptos Linux que deberías entender antes de empezar', descripcion: '187K vistas' },
  { id: 'oC4aE2Qc5tE', titulo: '¡Mira cómo Hyprland cambia tu Linux!', descripcion: '178K vistas' },
  { id: 'kEsILbeD13g', titulo: '¡Las 10 apps que no pueden faltar en tu Linux!', descripcion: '167K vistas' },
  { id: 'EaMvGe8Nqzs', titulo: 'Lo que Windows NO te permite hacer (pero Linux sí)', descripcion: '157K vistas' },
  { id: 'Ei4LbpeZTjI', titulo: 'Las mejores distros para gaming en Linux en 2025', descripcion: '100K vistas' },
];

export interface Experiencia {
  titulo: string;
  empresa: string;
  periodo: string;
  descripcion: string;
}

export const EXPERIENCIAS: Experiencia[] = [
  {
    titulo: 'Desarrollador de aplicaciones',
    empresa: 'Proyectos propios',
    periodo: '2025 - 2026',
    descripcion: 'Creé convertxyt, un programa de escritorio para descargar y convertir video y audio, con versiones para Linux y Windows (Tauri, Rust y React). También este portafolio, con Angular y Django.',
  },
  {
    titulo: 'Creador de contenido de Linux',
    empresa: 'YouTube, canal xeyt',
    periodo: '2025 - 2026',
    descripcion: 'Videos en español para acercar Linux a más gente: 20K suscriptores, más de 3 millones de vistas y 163 videos publicados.',
  },
  {
    titulo: 'Freelancer',
    empresa: 'Autónomo',
    periodo: '2025 - 2026',
    descripcion: 'Desarrollo de proyectos a la medida para distintos clientes.',
  },
  {
    titulo: 'Practicante de desarrollo',
    empresa: 'UNAM',
    periodo: '2023 - 2024',
    descripcion: 'Desarrollé un sistema de inventario.',
  },
  {
    titulo: 'Estudiante universitario',
    empresa: 'Universidad',
    periodo: '2019 - 2022',
    descripcion: 'Cursillos y proyectos de mi carrera, entre ellos varias aplicaciones.',
  },
];

export interface Hito {
  fecha: string;
  titulo: string;
  descripcion: string;
  etiqueta: string;
  color: string;
}

export const HITOS: Hito[] = [
  {
    fecha: 'Octubre 2024',
    titulo: 'Nace el canal',
    descripcion: 'Primer video publicado. El inicio de una comunidad de Linux en español.',
    etiqueta: 'inicio',
    color: 'c-red',
  },
  {
    fecha: '2025',
    titulo: '1,000 suscriptores',
    descripcion: 'Primer hito oficial. El canal empieza a tener comunidad real y constante.',
    etiqueta: 'hito',
    color: 'c-teal',
  },
  {
    fecha: '2025',
    titulo: '10,000 suscriptores',
    descripcion: 'Crecimiento constante en contenido de Linux.',
    etiqueta: '10K',
    color: 'c-mauve',
  },
  {
    fecha: 'Noviembre 2025',
    titulo: 'El video más visto: 238,000 vistas',
    descripcion: '"10 cosas que DEBES hacer después de instalar Linux (sí o sí)" sigue siendo el video más visto del canal.',
    etiqueta: '238K vistas',
    color: 'c-yellow',
  },
  {
    fecha: 'Abril 2026',
    titulo: '13,500 suscriptores',
    descripcion: 'La comunidad sigue creciendo, un año y medio después del primer video.',
    etiqueta: 'hito',
    color: 'c-peach',
  },
  {
    fecha: 'Noviembre 2026',
    titulo: '20,000 suscriptores',
    descripcion: 'Más de 3 millones de vistas y 163 videos publicados. Y seguimos.',
    etiqueta: 'hoy',
    color: 'c-blue',
  },
];
