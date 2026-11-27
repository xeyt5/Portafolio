import uuid
from pathlib import Path

from django.conf import settings
from PIL import Image, ImageOps, UnidentifiedImageError
from rest_framework.exceptions import ValidationError

TAMANO_MAXIMO = 8 * 1024 * 1024
ANCHO_MAXIMO = 1280


def procesar_imagen(archivo, carpeta):
    """valida la imagen subida, la guarda en WebP y regresa su ruta dentro de MEDIA_ROOT"""
    if archivo.size > TAMANO_MAXIMO:
        raise ValidationError({'imagen': 'La imagen no puede pesar más de 8 MB.'})

    try:
        img = ImageOps.exif_transpose(Image.open(archivo))
        tiene_transparencia = img.mode in ('RGBA', 'LA', 'PA') or 'transparency' in img.info
        img = img.convert('RGBA' if tiene_transparencia else 'RGB')
        if img.width > ANCHO_MAXIMO:
            alto = int(img.height * ANCHO_MAXIMO / img.width)
            img = img.resize((ANCHO_MAXIMO, alto), Image.LANCZOS)
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        raise ValidationError({'imagen': 'El archivo no es una imagen válida.'})

    ruta = f'{carpeta}/{uuid.uuid4()}.webp'
    destino = Path(settings.MEDIA_ROOT) / ruta
    destino.parent.mkdir(parents=True, exist_ok=True)
    img.save(destino, format='WEBP', quality=85)
    return ruta
