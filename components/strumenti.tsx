import { Guitar, PianoKeys, MicrophoneStage } from '@phosphor-icons/react/dist/ssr';
import { IconaClarinetto, IconaFlauto, IconaPercussioni, IconaSax, IconaTromba } from './icone';

export const STRUMENTI = [
  'Chitarra', 'Sax', 'Percussioni', 'Pianoforte', 'Flauto', 'Tromba', 'Clarinetto', 'Canto',
] as const;

// Solo per il select del modulo: strumenti della banda che la Scuola non mostra come tasti.
export const ALTRI_STRUMENTI_BANDA = ['Oboe', 'Fagotto', 'Corno', 'Trombone', 'Flicorno', 'Euphonium', 'Tuba'] as const;
export const STRUMENTO_ALTRO = 'Altro (scrivilo nelle note)';
// Non si suonano in banda: per questi la scelta di partenza è «Solo lezioni».
export const SOLO_LEZIONI: readonly string[] = ['Chitarra', 'Pianoforte', 'Canto'];

// Decorativa: il nome dello strumento è sempre scritto accanto all’icona.
export function IconaStrumento({ nome, size = 32 }: { nome: string; size?: number }) {
  switch (nome) {
    case 'Chitarra': return <Guitar size={size} weight="light" aria-hidden="true" />;
    case 'Pianoforte': return <PianoKeys size={size} weight="light" aria-hidden="true" />;
    case 'Canto': return <MicrophoneStage size={size} weight="light" aria-hidden="true" />;
    case 'Sax': return <IconaSax size={size} />;
    case 'Percussioni': return <IconaPercussioni size={size} />;
    case 'Flauto': return <IconaFlauto size={size} />;
    case 'Tromba': return <IconaTromba size={size} />;
    case 'Clarinetto': return <IconaClarinetto size={size} />;
    default: return null;
  }
}
