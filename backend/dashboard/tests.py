import io
import shutil
import tempfile
from pathlib import Path

from django.contrib.auth.models import User
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import override_settings
from PIL import Image
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from experiencia.models import Experiencia
from proyectos.models import Proyectos
from social.models import Video


def imagen(nombre='foto.png'):
    buffer = io.BytesIO()
    Image.new('RGB', (40, 40), 'purple').save(buffer, format='PNG')
    return SimpleUploadedFile(nombre, buffer.getvalue(), content_type='image/png')


class BaseAPI(APITestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.media = tempfile.mkdtemp()
        cls.ajuste = override_settings(MEDIA_ROOT=cls.media)
        cls.ajuste.enable()

    @classmethod
    def tearDownClass(cls):
        cls.ajuste.disable()
        shutil.rmtree(cls.media, ignore_errors=True)
        super().tearDownClass()

    def setUp(self):
        cache.clear()
        self.admin = User.objects.create_user('admin', password='clave-segura-1', is_staff=True)
        self.visitante = User.objects.create_user('normal', password='clave-segura-2')

    def como_admin(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {Token.objects.get_or_create(user=self.admin)[0].key}')


class Autenticacion(BaseAPI):
    def test_login_de_admin_devuelve_token(self):
        r = self.client.post('/api/auth/login/', {'username': 'admin', 'password': 'clave-segura-1'}, format='json')
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r.data['token'])
        self.assertTrue(r.data['user']['is_staff'])

    def test_login_rechaza_clave_incorrecta_y_a_quien_no_es_staff(self):
        for usuario, clave in (('admin', 'mala'), ('normal', 'clave-segura-2')):
            r = self.client.post('/api/auth/login/', {'username': usuario, 'password': clave}, format='json')
            self.assertEqual(r.status_code, 400, usuario)

    def test_login_limita_los_intentos(self):
        codigos = [
            self.client.post('/api/auth/login/', {'username': 'admin', 'password': 'mala'}, format='json').status_code
            for _ in range(11)
        ]
        self.assertEqual(codigos[-1], 429)

    def test_login_funciona_con_un_token_caducado_guardado(self):
        self.client.credentials(HTTP_AUTHORIZATION='Token caducado')
        r = self.client.post('/api/auth/login/', {'username': 'admin', 'password': 'clave-segura-1'}, format='json')
        self.assertEqual(r.status_code, 200)

    def test_me_exige_admin(self):
        self.assertEqual(self.client.get('/api/auth/me/').status_code, 401)
        self.como_admin()
        self.assertEqual(self.client.get('/api/auth/me/').data['user']['username'], 'admin')

    def test_logout_invalida_el_token(self):
        self.como_admin()
        self.assertEqual(self.client.post('/api/auth/logout/').status_code, 204)
        self.assertEqual(self.client.get('/api/auth/me/').status_code, 401)


class Permisos(BaseAPI):
    ESCRITURAS = [
        ('post', '/api/proyectos/', {'titulo': 'x', 'descripcion': 'y'}),
        ('post', '/api/proyectos/reordenar/', {'ids': []}),
        ('post', '/api/experiencia/', {'titulo': 'x', 'empresa': 'y', 'periodo': 'z', 'descripcion': 'd'}),
        ('post', '/api/social/estadisticas/', {'valor': '1', 'texto': 't'}),
        ('post', '/api/social/hitos/', {'fecha': 'f', 'titulo': 't', 'descripcion': 'd', 'etiqueta': 'e'}),
        ('post', '/api/social/videos/', {'youtube_id': 'eHnJi39TOYE', 'titulo': 't'}),
        ('patch', '/api/dashboard/update/', {'descripcion': 'hackeado'}),
    ]

    def test_nadie_sin_admin_puede_escribir(self):
        for metodo, url, datos in self.ESCRITURAS:
            r = getattr(self.client, metodo)(url, datos, format='json')
            self.assertEqual(r.status_code, 401, url)

        self.client.credentials(HTTP_AUTHORIZATION=f'Token {Token.objects.create(user=self.visitante).key}')
        for metodo, url, datos in self.ESCRITURAS:
            r = getattr(self.client, metodo)(url, datos, format='json')
            self.assertEqual(r.status_code, 403, url)

    def test_borrar_y_editar_exigen_admin(self):
        proyecto = Proyectos.objects.create(titulo='a', slug='a', descripcion='d')
        url = f'/api/proyectos/{proyecto.id}/'
        self.assertEqual(self.client.delete(url).status_code, 401)
        self.assertEqual(self.client.patch(url, {'titulo': 'b'}, format='json').status_code, 401)
        self.assertEqual(self.client.post(f'{url}imagenes/', {'imagen': imagen()}, format='multipart').status_code, 401)
        self.assertTrue(Proyectos.objects.filter(pk=proyecto.pk, titulo='a').exists())

    def test_cualquiera_puede_leer(self):
        for url in ('/api/proyectos/', '/api/experiencia/', '/api/social/estadisticas/',
                    '/api/social/hitos/', '/api/social/videos/', '/api/dashboard/'):
            self.assertEqual(self.client.get(url).status_code, 200, url)


class Proyectos_CRUD(BaseAPI):
    def setUp(self):
        super().setUp()
        self.como_admin()

    def crear(self, titulo='Mi Proyecto Ñandú', **extra):
        return self.client.post('/api/proyectos/', {'titulo': titulo, 'descripcion': 'd', **extra}, format='json')

    def test_crear_genera_slug_unico_y_orden_al_final(self):
        a, b = self.crear(), self.crear()
        self.assertEqual(a.status_code, 201)
        self.assertEqual(a.data['slug'], 'mi-proyecto-nandu')
        self.assertEqual(b.data['slug'], 'mi-proyecto-nandu-2')
        self.assertEqual((a.data['orden'], b.data['orden']), (0, 1))

    def test_renombrar_conserva_el_slug(self):
        creado = self.crear('uno').data
        r = self.client.patch(f"/api/proyectos/{creado['id']}/", {'titulo': 'dos'}, format='json')
        self.assertEqual((r.data['titulo'], r.data['slug']), ('dos', 'uno'))

    def test_enlaces_solo_admiten_web(self):
        malo = self.crear(enlaces=[{'texto': 'x', 'url': 'javascript:alert(1)'}])
        self.assertEqual(malo.status_code, 400)
        bueno = self.crear(enlaces=[{'texto': 'x', 'url': 'https://example.com'}], stack=['Rust'])
        self.assertEqual(bueno.status_code, 201)
        self.assertEqual(bueno.data['enlaces'], [{'texto': 'x', 'url': 'https://example.com'}])

    def test_imagenes_subir_limite_y_borrado_del_archivo(self):
        proyecto = self.crear().data
        url = f"/api/proyectos/{proyecto['id']}/imagenes/"
        for i in range(3):
            r = self.client.post(url, {'imagen': imagen()}, format='multipart')
            self.assertEqual(r.status_code, 201)
        self.assertEqual(len(r.data['imagenes']), 3)
        self.assertTrue(r.data['imagenes'][0]['imagen'].startswith('http'))
        self.assertEqual(self.client.post(url, {'imagen': imagen()}, format='multipart').status_code, 400)

        ruta = r.data['imagenes'][0]['imagen'].split('/media/')[1]
        self.assertTrue((Path(self.media) / ruta).exists())
        r = self.client.delete(f"{url}{r.data['imagenes'][0]['id']}/")
        self.assertEqual(len(r.data['imagenes']), 2)
        self.assertFalse((Path(self.media) / ruta).exists())

        restantes = [i['imagen'].split('/media/')[1] for i in r.data['imagenes']]
        self.assertEqual(self.client.delete(f"/api/proyectos/{proyecto['id']}/").status_code, 204)
        for ruta in restantes:
            self.assertFalse((Path(self.media) / ruta).exists())

    def test_archivo_que_no_es_imagen_se_rechaza(self):
        proyecto = self.crear().data
        falso = SimpleUploadedFile('x.png', b'esto no es una imagen', content_type='image/png')
        r = self.client.post(f"/api/proyectos/{proyecto['id']}/imagenes/", {'imagen': falso}, format='multipart')
        self.assertEqual(r.status_code, 400)

    def test_reordenar(self):
        ids = [self.crear(str(i)).data['id'] for i in range(3)]
        r = self.client.post('/api/proyectos/reordenar/', {'ids': list(reversed(ids))}, format='json')
        self.assertEqual([p['id'] for p in r.data], list(reversed(ids)))
        for invalido in (ids[:2], ids + [ids[0]], [999, *ids[:2]], 'hola'):
            r = self.client.post('/api/proyectos/reordenar/', {'ids': invalido}, format='json')
            self.assertEqual(r.status_code, 400, invalido)


class Otros_CRUD(BaseAPI):
    def setUp(self):
        super().setUp()
        self.como_admin()

    def test_experiencia_crear_editar_borrar(self):
        datos = {'titulo': 'Dev', 'empresa': 'ACME', 'periodo': '2026', 'descripcion': 'd'}
        creado = self.client.post('/api/experiencia/', datos, format='json').data
        url = f"/api/experiencia/{creado['id']}/"
        self.assertEqual(self.client.patch(url, {'empresa': 'Otra'}, format='json').data['empresa'], 'Otra')
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertFalse(Experiencia.objects.exists())

    def test_color_debe_ser_de_la_paleta(self):
        r = self.client.post('/api/social/estadisticas/', {'valor': '1', 'texto': 't', 'color': 'x onload=y'}, format='json')
        self.assertEqual(r.status_code, 400)

    def test_video_acepta_enlace_o_id_y_rechaza_lo_demas(self):
        validos = {
            'https://www.youtube.com/watch?v=eHnJi39TOYE&t=10s': 'eHnJi39TOYE',
            'https://youtu.be/eVxFqq_3IQg?si=abc': 'eVxFqq_3IQg',
            'https://www.youtube.com/shorts/oC4aE2Qc5tE': 'oC4aE2Qc5tE',
            'kEsILbeD13g': 'kEsILbeD13g',
        }
        for entrada, esperado in validos.items():
            r = self.client.post('/api/social/videos/', {'youtube_id': entrada, 'titulo': 't'}, format='json')
            self.assertEqual(r.status_code, 201, entrada)
            self.assertEqual(r.data['youtube_id'], esperado)

        for invalido in ('hola', 'https://evil.example/watch?v=eHnJi39TOYE', '"><script>x</script>', 'kEsILbeD13g'):
            r = self.client.post('/api/social/videos/', {'youtube_id': invalido, 'titulo': 't'}, format='json')
            self.assertEqual(r.status_code, 400, invalido)

    def test_video_se_puede_editar_sin_chocar_consigo_mismo(self):
        video = Video.objects.create(youtube_id='eHnJi39TOYE', titulo='t')
        r = self.client.patch(f'/api/social/videos/{video.id}/', {'youtube_id': 'eHnJi39TOYE', 'titulo': 'nuevo'}, format='json')
        self.assertEqual(r.status_code, 200)

    def test_perfil_imagen_invalida_no_borra_la_anterior_ni_el_texto(self):
        self.client.patch('/api/dashboard/update/', {'descripcion': 'hola', 'imagen': imagen()}, format='multipart')
        antes = self.client.get('/api/dashboard/').data['data']['dashboard']
        self.assertTrue(antes['imagen'].startswith('http'))

        falso = SimpleUploadedFile('x.png', b'no', content_type='image/png')
        r = self.client.patch('/api/dashboard/update/', {'descripcion': 'otra', 'imagen': falso}, format='multipart')
        self.assertEqual(r.status_code, 400)
        despues = self.client.get('/api/dashboard/').data['data']['dashboard']
        self.assertEqual(despues, antes)
        self.assertTrue((Path(self.media) / antes['imagen'].split('/media/')[1]).exists())

    def test_perfil_cambiar_imagen_borra_la_anterior_y_devuelve_url_completa(self):
        primera = self.client.patch('/api/dashboard/update/', {'imagen': imagen()}, format='multipart').data['data']['dashboard']
        segunda = self.client.patch('/api/dashboard/update/', {'imagen': imagen()}, format='multipart').data['data']['dashboard']
        self.assertTrue(segunda['imagen'].startswith('http'))
        self.assertNotEqual(primera['imagen'], segunda['imagen'])
        self.assertFalse((Path(self.media) / primera['imagen'].split('/media/')[1]).exists())


class Sembrado(BaseAPI):
    def test_llena_lo_vacio_y_no_pisa_lo_editado(self):
        call_command('sembrar_contenido', verbosity=0, stdout=io.StringIO())
        self.assertEqual(Proyectos.objects.count(), 5)
        self.assertEqual(Proyectos.objects.first().imagenes.count(), 3)
        self.assertEqual(Experiencia.objects.count(), 5)

        Experiencia.objects.first().delete()
        Proyectos.objects.filter(slug='configs').update(titulo='editado')
        call_command('sembrar_contenido', verbosity=0, stdout=io.StringIO())
        self.assertEqual(Experiencia.objects.count(), 4)
        self.assertEqual(Proyectos.objects.get(slug='configs').titulo, 'editado')
