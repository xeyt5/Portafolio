from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('proyectos', '0001_initial'),
    ]

    operations = [
        migrations.RemoveField(model_name='proyectos', name='url'),
        migrations.AlterModelOptions(name='proyectos', options={'ordering': ['orden', 'id']}),
        migrations.AlterModelOptions(name='proyectoimagen', options={'ordering': ['orden', 'id']}),
        migrations.AddField(
            model_name='proyectos',
            name='slug',
            field=models.SlugField(default='', max_length=80, unique=True),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='proyectos',
            name='resumen',
            field=models.CharField(blank=True, max_length=255),
        ),
        migrations.AddField(
            model_name='proyectos',
            name='stack',
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name='proyectos',
            name='plataformas',
            field=models.CharField(blank=True, max_length=120),
        ),
        migrations.AddField(
            model_name='proyectos',
            name='arbol',
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name='proyectos',
            name='enlaces',
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name='proyectos',
            name='orden',
            field=models.PositiveIntegerField(default=0),
        ),
        migrations.AddField(
            model_name='proyectoimagen',
            name='alt',
            field=models.CharField(blank=True, max_length=255),
        ),
    ]
