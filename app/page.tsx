import { Render } from '@puckeditor/core/rsc';
import { supabase } from '@/lib/supabase';
import type { BandinaContact, MediaSection } from '@/lib/types';
import { defaultSettings } from '@/lib/types';
import { config, datiIniziali, type DatiSito } from '@/components/editor/config';
import { getPaginaPubblicata } from '@/lib/pagina';

export const dynamic = 'force-dynamic';

async function getDatiSito(): Promise<DatiSito> {
  const [impostazioni, eventi] = await Promise.all([
    supabase.from('site_settings').select('key, value').in('key', ['direttore', 'bandina_contacts']).then(r => r.data ?? [], () => []),
    supabase.from('media_sections').select('*')
      .eq('is_published', true).order('event_date', { ascending: false, nullsFirst: false }).limit(3)
      .then(r => (r.data ?? []) as MediaSection[], () => []),
  ]);
  const s = Object.fromEntries(impostazioni.map(r => [r.key, r.value]));
  return {
    eventi,
    contatti: (s.bandina_contacts as BandinaContact[]) ?? [],
    direttore: (s.direttore as string) ?? defaultSettings.direttore,
  };
}

export default async function HomePage() {
  const [pagina, dati] = await Promise.all([getPaginaPubblicata(), getDatiSito()]);
  // Finché nessuno pubblica dall'editor, la homepage è quella di partenza
  const data = (pagina as typeof datiIniziali | null) ?? datiIniziali;
  // Il tema serve alla Sezione «Colore a scelta» per scegliere il testo che si legge
  return <Render config={config} data={data} metadata={{ ...dati, tema: data.root?.props } as unknown as Record<string, unknown>} />;
}
