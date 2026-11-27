import shutil
import uuid
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand

from dashboard.models import Dashboard
from experiencia.models import Experiencia
from proyectos.models import ProyectoImagen, Proyectos
from social.models import Estadistica, Hito, Video

CAPTURAS = settings.BASE_DIR.parent / 'frontend' / 'public' / 'capturas'

BIO = (
    'Creo aplicaciones web y programas de escritorio, y hago videos en español '
    'para que cualquiera pueda empezar a usar Linux.'
)

PROYECTOS = [
    {
        'slug': 'convertxyt',
        'titulo': 'convertxyt',
        'resumen': 'Baja videos y música, y cambia el formato de tus archivos',
        'descripcion': (
            'Un programa para tu computadora que descarga videos y música, y convierte archivos a '
            'otro formato, uno por uno o muchos a la vez. Se instala en Linux y Windows, y te avisa '
            'solo cuando hay una versión nueva.'
        ),
        'stack': ['Tauri', 'Rust', 'React', 'TypeScript', 'yt-dlp', 'ffmpeg'],
        'plataformas': 'Linux y Windows',
        'enlaces': [
            {'texto': 'Descargar gratis', 'url': 'https://github.com/xeyt5/convertxyt/releases/latest'},
            {'texto': 'Ver el código', 'url': 'https://github.com/xeyt5/convertxyt'},
        ],
        'capturas': [
            ('convertxyt-descargar.webp', 'Pestaña Descargar de convertxyt, con URL, calidad, perfil y destino'),
            ('convertxyt-convertir.webp', 'Pestaña Convertir de convertxyt'),
            ('convertxyt-audio.webp', 'Pestaña Audio de convertxyt'),
        ],
    },
    {
        'slug': 'portafolio',
        'titulo': 'portafolio',
        'resumen': 'Esta misma página, hecha como un escritorio Linux',
        'descripcion': (
            'La página que estás viendo. Está hecha para parecerse a mi propio escritorio Linux: la '
            'barra de arriba te lleva a cada sección, y cada sección se abre como un espacio de '
            'trabajo con sus ventanas.'
        ),
        'stack': ['Angular', 'TailwindCSS', 'Django', 'TypeScript'],
        'enlaces': [{'texto': 'Ver el código', 'url': 'https://github.com/xeyt5/Portafolio'}],
        'capturas': [('portafolio.webp', 'Página de inicio de este portafolio')],
    },
    {
        'slug': 'configs',
        'titulo': 'configs',
        'resumen': 'Los ajustes de mi escritorio Linux, para quien quiera copiarlos',
        'descripcion': (
            'Los archivos con los que personalizo mi escritorio Linux: la barra, los colores, los '
            'fondos y la terminal. Están publicados para que cualquiera los pueda usar.'
        ),
        'stack': ['Hyprland', 'Waybar', 'fastfetch', 'CSS'],
        'arbol': ['fastfetch/', 'ranger/', 'starfish/', 'themes/', 'waybar/'],
        'enlaces': [{'texto': 'Ver el código', 'url': 'https://github.com/xeyt5/configs'}],
    },
    {
        'slug': 'blog-tecnologia',
        'titulo': 'blog-tecnologia',
        'resumen': 'Donde comparto lo que aprendo sobre Linux y programación',
        'descripcion': (
            'Un blog de tecnología donde comparto mis conocimientos sobre Linux, programación y '
            'desarrollo web. Construido con Angular y TailwindCSS para una experiencia de usuario fluida.'
        ),
        'stack': ['Angular', 'TailwindCSS'],
    },
    {
        'slug': 'gestor-tareas',
        'titulo': 'gestor-tareas',
        'resumen': 'Una app para organizar el trabajo de cada día',
        'descripcion': (
            'Una aplicación de gestión de tareas que me ayuda a organizar mi trabajo diario. '
            'Desarrollada con Angular para el frontend y Django para el backend.'
        ),
        'stack': ['Angular', 'Django'],
    },
]

EXPERIENCIAS = [
    {
        'titulo': 'Desarrollador de aplicaciones',
        'empresa': 'Proyectos propios',
        'periodo': '2025 - 2026',
        'descripcion': (
            'Creé convertxyt, un programa de escritorio para descargar y convertir video y audio, con '
            'versiones para Linux y Windows (Tauri, Rust y React). También este portafolio, con Angular y Django.'
        ),
    },
    {
        'titulo': 'Creador de contenido de Linux',
        'empresa': 'YouTube, canal xeyt',
        'periodo': '2025 - 2026',
        'descripcion': (
            'Videos en español para acercar Linux a más gente: 20K suscriptores, más de 3 millones '
            'de vistas y 163 videos publicados.'
        ),
    },
    {
        'titulo': 'Freelancer',
        'empresa': 'Autónomo',
        'periodo': '2025 - 2026',
        'descripcion': 'Desarrollo de proyectos a la medida para distintos clientes.',
    },
    {
        'titulo': 'Practicante de desarrollo',
        'empresa': 'UNAM',
        'periodo': '2023 - 2024',
        'descripcion': 'Desarrollé un sistema de inventario.',
    },
    {
        'titulo': 'Estudiante universitario',
        'empresa': 'Universidad',
        'periodo': '2019 - 2022',
        'descripcion': 'Cursillos y proyectos de mi carrera, entre ellos varias aplicaciones.',
    },
]

ESTADISTICAS = [
    {'valor': '20K', 'texto': 'suscriptores en YouTube', 'color': 'c-red'},
    {'valor': '3M+', 'texto': 'vistas en total', 'color': 'c-yellow'},
    {'valor': '163', 'texto': 'videos publicados', 'color': 'c-teal'},
]

HITOS = [
    {
        'fecha': 'Octubre 2024',
        'titulo': 'Nace el canal',
        'descripcion': 'Primer video publicado. El inicio de una comunidad de Linux en español.',
        'etiqueta': 'inicio',
        'color': 'c-red',
    },
    {
        'fecha': '2025',
        'titulo': '1,000 suscriptores',
        'descripcion': 'Primer hito oficial. El canal empieza a tener comunidad real y constante.',
        'etiqueta': 'hito',
        'color': 'c-teal',
    },
    {
        'fecha': '2025',
        'titulo': '10,000 suscriptores',
        'descripcion': 'Crecimiento constante en contenido de Linux.',
        'etiqueta': '10K',
        'color': 'c-mauve',
    },
    {
        'fecha': 'Noviembre 2025',
        'titulo': 'El video más visto: 238,000 vistas',
        'descripcion': '"10 cosas que DEBES hacer después de instalar Linux (sí o sí)" sigue siendo el video más visto del canal.',
        'etiqueta': '238K vistas',
        'color': 'c-yellow',
    },
    {
        'fecha': 'Abril 2026',
        'titulo': '13,500 suscriptores',
        'descripcion': 'La comunidad sigue creciendo, un año y medio después del primer video.',
        'etiqueta': 'hito',
        'color': 'c-peach',
    },
    {
        'fecha': 'Noviembre 2026',
        'titulo': '20,000 suscriptores',
        'descripcion': 'Más de 3 millones de vistas y 163 videos publicados. Y seguimos.',
        'etiqueta': 'hoy',
        'color': 'c-blue',
    },
]

VIDEOS = [
    {'youtube_id': 'eHnJi39TOYE', 'titulo': '10 cosas que DEBES hacer después de instalar Linux (sí o sí)', 'descripcion': '238K vistas'},
    {'youtube_id': 'eVxFqq_3IQg', 'titulo': 'Conceptos Linux que deberías entender antes de empezar', 'descripcion': '187K vistas'},
    {'youtube_id': 'oC4aE2Qc5tE', 'titulo': '¡Mira cómo Hyprland cambia tu Linux!', 'descripcion': '178K vistas'},
    {'youtube_id': 'kEsILbeD13g', 'titulo': '¡Las 10 apps que no pueden faltar en tu Linux!', 'descripcion': '167K vistas'},
    {'youtube_id': 'EaMvGe8Nqzs', 'titulo': 'Lo que Windows NO te permite hacer (pero Linux sí)', 'descripcion': '157K vistas'},
    {'youtube_id': 'Ei4LbpeZTjI', 'titulo': 'Las mejores distros para gaming en Linux en 2025', 'descripcion': '100K vistas'},
]


class Command(BaseCommand):
    help = 'Carga el contenido inicial del portafolio. Solo llena las tablas vacías: nunca pisa lo editado.'

    def handle(self, *args, **options):
        self._simple(Experiencia, EXPERIENCIAS)
        self._simple(Estadistica, ESTADISTICAS)
        self._simple(Hito, HITOS)
        self._simple(Video, VIDEOS)
        self._proyectos()
        self._perfil()

    def _simple(self, modelo, filas):
        nombre = modelo._meta.verbose_name_plural
        if modelo.objects.exists():
            self.stdout.write(f'{nombre}: ya tiene datos, no se toca')
            return
        modelo.objects.bulk_create(modelo(orden=i, **fila) for i, fila in enumerate(filas))
        self.stdout.write(self.style.SUCCESS(f'{nombre}: {len(filas)} creados'))

    def _proyectos(self):
        if Proyectos.objects.exists():
            self.stdout.write('proyectos: ya tiene datos, no se toca')
            return
        for i, datos in enumerate(PROYECTOS):
            campos = {clave: valor for clave, valor in datos.items() if clave != 'capturas'}
            proyecto = Proyectos.objects.create(orden=i, **campos)
            for j, (archivo, alt) in enumerate(datos.get('capturas', [])):
                ProyectoImagen.objects.create(proyecto=proyecto, imagen=self._copiar(archivo), alt=alt, orden=j)
        self.stdout.write(self.style.SUCCESS(f'proyectos: {len(PROYECTOS)} creados'))

    def _copiar(self, archivo):
        ruta = f'proyectos/{uuid.uuid4()}{Path(archivo).suffix}'
        destino = Path(settings.MEDIA_ROOT) / ruta
        destino.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(CAPTURAS / archivo, destino)
        return ruta

    def _perfil(self):
        perfil = Dashboard.objects.first()
        if perfil is None:
            Dashboard.objects.create(descripcion=BIO)
        elif not perfil.descripcion:
            perfil.descripcion = BIO
            perfil.save()
        else:
            self.stdout.write('perfil: ya tiene datos, no se toca')
            return
        self.stdout.write(self.style.SUCCESS('perfil: descripción creada'))
