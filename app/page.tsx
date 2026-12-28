import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import type { SiteSettings, BandinaContact, MediaSection } from '@/lib/types';
import { defaultSettings } from '@/lib/types';
import Hero, { heroDefault } from '@/components/sezioni/Hero';
import ChiSiamo, { chiSiamoDefault } from '@/components/sezioni/ChiSiamo';
import Bandina, { bandinaDefault } from '@/components/sezioni/Bandina';
import Attivita, { attivitaDefault } from '@/components/sezioni/Attivita';
import Scuola, { scuolaDefault } from '@/components/sezioni/Scuola';
import AnteprimaGalleria, { anteprimaGalleriaDefault } from '@/components/sezioni/AnteprimaGalleria';
import Contatti, { contattiDefault } from '@/components/sezioni/Contatti';

export const dynamic = 'force-dynamic';

async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const { data } = await supabase.from('site_settings').select('*');
    const s: Record<string, unknown> = {};
    for (const row of data ?? []) s[row.key] = row.value;
    return {
      direttore: (s.direttore as string) ?? defaultSettings.direttore,
      bandina_contacts: (s.bandina_contacts as BandinaContact[]) ?? [],
    };
  } catch {
    return defaultSettings;
  }
}

async function getUltimiEventi(): Promise<MediaSection[]> {
  try {
    const { data } = await supabase.from('media_sections').select('*')
      .eq('is_published', true).order('event_date', { ascending: false, nullsFirst: false }).limit(3);
    return (data ?? []) as MediaSection[];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [settings, eventi] = await Promise.all([getSiteSettings(), getUltimiEventi()]);
  return (
    <>
      <Navbar />
      <main>
        <Hero {...heroDefault} />
        <ChiSiamo {...chiSiamoDefault} direttore={settings.direttore} />
        <Bandina {...bandinaDefault} />
        <Attivita {...attivitaDefault} />
        <Scuola {...scuolaDefault} />
        <AnteprimaGalleria {...anteprimaGalleriaDefault} eventi={eventi} />
        <Contatti {...contattiDefault} contatti={settings.bandina_contacts} />
      </main>
      <Footer />
    </>
  );
}
