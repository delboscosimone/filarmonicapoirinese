import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Dinamica come le altre pagine: tema e anno del footer letti a ogni richiesta
export const dynamic = 'force-dynamic';

const URL_PRIVACY = 'https://www.filarmonicapoirinese.it/privacy';
const DESCRIZIONE = 'Come il sito della Filarmonica Poirinese tratta i dati di chi lo visita.';

export const metadata: Metadata = {
  title: 'Privacy',
  description: DESCRIZIONE,
  alternates: { canonical: URL_PRIVACY },
  openGraph: { title: 'Privacy | Filarmonica Poirinese', description: DESCRIZIONE, url: URL_PRIVACY },
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar nessunaAttiva />
      <main id="contenuto" className="notte min-h-screen">
        <div className="contenitore pt-[calc(var(--alt-header)+32px)] pb-14">
          <h1 className="titolo-pagina">Privacy</h1>
          <p className="piccolo text-muted mt-2">Ultimo aggiornamento: 29 dicembre 2026</p>
          <p className="testo-corrente mt-4">
            Informativa ai sensi degli articoli 13 e 14 del Regolamento (UE) 2016/679 (GDPR). Questo sito non usa cookie
            di profilazione né strumenti di statistica, e non raccoglie dati con moduli.
          </p>

          <h2 className="titolo-blocco mt-10">Titolare del trattamento</h2>
          <p className="testo-corrente mt-4">
            Filarmonica Poirinese A.P.S., Via Paolo Gaidano 2, 10046 Poirino (TO), codice fiscale 94000100019.
            Per qualsiasi domanda: <a href="mailto:info@filarmonicapoirinese.it" className="text-gold underline underline-offset-4">info@filarmonicapoirinese.it</a>.
          </p>

          <h2 className="titolo-blocco mt-10">Dati tecnici di navigazione</h2>
          <p className="testo-corrente mt-4">
            Come ogni sito, il servizio che lo ospita registra per motivi di sicurezza e di funzionamento alcuni dati tecnici
            delle visite (indirizzo IP, pagina richiesta, data e ora, tipo di browser). Questi registri sono conservati dal
            fornitore dell’hosting solo per il tempo previsto dal suo servizio di registrazione (di norma da qualche ora a
            pochi giorni), poi cancellati in automatico, e non servono a identificare chi visita. Base giuridica: legittimo
            interesse a tenere il sito sicuro e funzionante.
          </p>

          <h2 className="titolo-blocco mt-10">Fornitori che ci aiutano</h2>
          <p className="testo-corrente mt-4">
            Il sito è ospitato da Vercel Inc. (Stati Uniti), che riceve i dati tecnici delle visite. I contenuti del sito
            (testi, foto e copertine degli eventi) sono conservati da Supabase Inc.; le foto delle pagine evento il browser le scarica
            direttamente da Supabase, che quindi riceve l’indirizzo IP e il tipo di browser di chi le guarda. Entrambi trattano i dati per conto
            dell’associazione. Il trasferimento verso gli Stati Uniti avviene con le garanzie previste dal GDPR (Data
            Privacy Framework UE-USA o clausole contrattuali tipo della Commissione europea).
          </p>

          <h2 className="titolo-blocco mt-10">WhatsApp ed email</h2>
          <p className="testo-corrente mt-4">
            Il modulo «Voglio suonare» prepara un messaggio nel tuo browser: il sito non lo riceve e non lo salva.
            Il messaggio parte solo se scegli tu di aprire WhatsApp o l’email e di inviarlo. Da quel momento lo riceve
            la persona a cui scrivi, che lo usa solo per risponderti. WhatsApp tratta i dati secondo la propria informativa.
          </p>

          <h2 className="titolo-blocco mt-10">Video di YouTube</h2>
          <p className="testo-corrente mt-4">
            Le miniature dei video sono servite dal sito. Il lettore di YouTube (youtube-nocookie.com) si carica solo
            quando premi il pulsante del video: da quel momento Google riceve il tuo indirizzo IP e il lettore può salvare
            dati nel browser. Vale l’informativa di Google.
          </p>

          <h2 className="titolo-blocco mt-10">Caratteri</h2>
          <p className="testo-corrente mt-4">
            I caratteri del sito sono serviti dal sito stesso: la visita non contatta Google Fonts.
          </p>

          <h2 className="titolo-blocco mt-10">I tuoi diritti</h2>
          <p className="testo-corrente mt-4">
            Puoi chiedere in ogni momento di accedere ai tuoi dati, correggerli, cancellarli, limitarne il trattamento
            od opporti, scrivendo all’indirizzo qui sopra. Puoi anche presentare reclamo al Garante per la protezione dei
            dati personali (garanteprivacy.it).
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
