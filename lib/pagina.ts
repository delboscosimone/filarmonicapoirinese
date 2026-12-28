import { cache } from 'react';
import type { Data } from '@puckeditor/core';
import { supabase } from '@/lib/supabase';
import type { Tema } from '@/lib/tema';

import { CHIAVE_PAGINA } from '@/lib/pagina-chiavi';

/** Homepage pubblicata dall'editor, o null se non è mai stata pubblicata (si usano le sezioni di partenza). */
export const getPaginaPubblicata = cache(async (): Promise<Data | null> => {
  try {
    const { data } = await supabase.from('site_settings').select('value').eq('key', CHIAVE_PAGINA).maybeSingle();
    const v = data?.value as Data | undefined;
    return v && Array.isArray(v.content) ? v : null;
  } catch {
    return null;
  }
});

export async function getTemaPubblicato(): Promise<Partial<Tema> | null> {
  const p = await getPaginaPubblicata();
  return (p?.root?.props as Partial<Tema> | undefined) ?? null;
}
