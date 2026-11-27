from django.db import models


class Experiencia(models.Model):
    titulo = models.CharField(max_length=120)
    empresa = models.CharField(max_length=120)
    periodo = models.CharField(max_length=60)
    descripcion = models.TextField()
    orden = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['orden', 'id']

    def __str__(self):
        return f'{self.titulo} ({self.empresa})'
