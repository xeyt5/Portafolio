import { Component, inject, signal } from '@angular/core';
import { Video } from '../../core/data/portafolio';
import { Contenido } from '../../core/services/contenido';
import { SafeUrlPipe } from '../../pipes/safe-url-pipe';

/** lista de videos, el reproductor de YouTube solo se carga al elegir uno */
@Component({
  selector: 'app-playlist',
  imports: [SafeUrlPipe],
  templateUrl: './playlist.html',
  styleUrl: './playlist.css',
})
export class Playlist {
  readonly videos = inject(Contenido).videos;
  actual = signal<Video | null>(null);

  embed(video: Video): string {
    return `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`;
  }
}
