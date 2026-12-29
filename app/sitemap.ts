import { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://www.filarmonicapoirinese.it';

  const { data: sections } = await supabase
    .from('media_sections')
    .select('slug, updated_at')
    .eq('is_published', true);

  const mediaPages: MetadataRoute.Sitemap = (sections ?? []).map(s => ({
    url: `${baseUrl}/media/${s.slug}`,
    lastModified: new Date(s.updated_at),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  // lastmod di home e galleria = ultimo evento modificato (undefined se non ce ne sono)
  const ultimo = (sections ?? []).reduce((m, s) => (s.updated_at > m ? s.updated_at : m), '');
  const lastModified = ultimo ? new Date(ultimo) : undefined;

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/galleria`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/privacy`,
      // Data fissa dell'informativa: aggiornarla insieme al testo di app/privacy/page.tsx
      lastModified: new Date('2026-12-29'),
      changeFrequency: 'yearly',
      priority: 0.2,
    },
    ...mediaPages,
  ];
}
