from django.db import models


class Color(models.TextChoices):
    """clases de color de la paleta Catppuccin que están en styles.css"""

    ROJO = 'c-red', 'Rojo'
    DURAZNO = 'c-peach', 'Durazno'
    AMARILLO = 'c-yellow', 'Amarillo'
    VERDE = 'c-green', 'Verde'
    TURQUESA = 'c-teal', 'Turquesa'
    ZAFIRO = 'c-sapphire', 'Zafiro'
    AZUL = 'c-blue', 'Azul'
    MALVA = 'c-mauve', 'Malva'
    ROSA = 'c-pink', 'Rosa'


class Estadistica(models.Model):
    valor = models.CharField(max_length=30)
    texto = models.CharField(max_length=120)
    color = models.CharField(max_length=20, choices=Color.choices, default=Color.MALVA)
    orden = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['orden', 'id']

    def __str__(self):
        return f'{self.valor} {self.texto}'


class Hito(models.Model):
    fecha = models.CharField(max_length=60)
    titulo = models.CharField(max_length=160)
    descripcion = models.TextField()
    etiqueta = models.CharField(max_length=30)
    color = models.CharField(max_length=20, choices=Color.choices, default=Color.MALVA)
    orden = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['orden', 'id']

    def __str__(self):
        return self.titulo


class Video(models.Model):
    youtube_id = models.CharField(max_length=11, unique=True)
    titulo = models.CharField(max_length=200)
    descripcion = models.CharField(max_length=120, blank=True)
    orden = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['orden', 'id']

    def __str__(self):
        return self.titulo
