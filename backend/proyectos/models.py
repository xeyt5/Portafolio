import uuid

from django.db import models
from django.db.models.signals import post_delete
from django.dispatch import receiver

# Create your models here.

def proyectos_upload_to(instance, filename):
    ext = filename.split('.')[-1].lower()
    return f'proyectos/{uuid.uuid4()}.{ext}'

class Proyectos(models.Model):
    titulo = models.CharField(max_length=255)
    slug = models.SlugField(max_length=80, unique=True)
    resumen = models.CharField(max_length=255, blank=True)
    descripcion = models.TextField()
    stack = models.JSONField(default=list, blank=True)
    plataformas = models.CharField(max_length=120, blank=True)
    arbol = models.JSONField(default=list, blank=True)
    enlaces = models.JSONField(default=list, blank=True)
    orden = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['orden', 'id']

    def __str__(self):
        return self.titulo


class ProyectoImagen(models.Model):
    proyecto = models.ForeignKey(Proyectos, on_delete=models.CASCADE, related_name='imagenes')
    imagen = models.ImageField(upload_to=proyectos_upload_to)
    alt = models.CharField(max_length=255, blank=True)
    orden = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['orden', 'id']

    def __str__(self):
        return f'Imagen del proyecto: {self.proyecto.titulo}'


@receiver(post_delete, sender=ProyectoImagen)
def borrar_archivo(sender, instance, **kwargs):
    """se ejecuta también al borrar un proyecto para no dejar archivos sueltos en media/"""
    if instance.imagen:
        instance.imagen.storage.delete(instance.imagen.name)
