import { Guitar, PianoKeys, MicrophoneStage } from '@phosphor-icons/react/dist/ssr';
import { IconaClarinetto, IconaFlauto, IconaPercussioni, IconaSax, IconaTromba } from './icone';

export const STRUMENTI = [
  'Chitarra', 'Sax', 'Percussioni', 'Pianoforte', 'Flauto', 'Tromba', 'Clarinetto', 'Vocalità',
] as const;

export function IconaStrumento({ nome, size = 32 }: { nome: string; size?: number }) {
  switch (nome) {
    case 'Chitarra': return <Guitar size={size} weight="light" />;
    case 'Pianoforte': return <PianoKeys size={size} weight="light" />;
    case 'Vocalità': return <MicrophoneStage size={size} weight="light" />;
    case 'Sax': return <IconaSax size={size} />;
    case 'Percussioni': return <IconaPercussioni size={size} />;
    case 'Flauto': return <IconaFlauto size={size} />;
    case 'Tromba': return <IconaTromba size={size} />;
    case 'Clarinetto': return <IconaClarinetto size={size} />;
    default: return null;
  }
}
