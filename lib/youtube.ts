// Riconoscimento dei video YouTube: usato da CardEvento (conteggi) e dalla pagina evento (video incorporati).
// Playlist, canali e altri link YouTube non sono «video»: finiscono in «Altri link».
export function getYouTubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^(www|m|music)\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.split('/')[1] ?? null;
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const [, primo, secondo] = u.pathname.split('/');
      id = primo === 'watch' ? u.searchParams.get('v') : ['embed', 'shorts', 'live', 'v'].includes(primo) ? secondo ?? null : null;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function isYouTube(url: string) {
  return getYouTubeId(url) !== null;
}
