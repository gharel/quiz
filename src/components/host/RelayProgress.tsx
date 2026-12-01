import { Check, Circle, Minus, X } from 'lucide-react';
import type { ConnectProgress, ConnectStep, RelayState } from '../../game/useHost';
import { BROKERS } from '../../live/transport';

const STEPS: [ConnectStep, string][] = [
  ['module', 'Chargement du module temps réel'],
  ['relays', 'Connexion aux relais'],
  ['pin', 'Réservation du code de la partie'],
];

type Mark = 'done' | 'current' | 'todo' | 'failed' | 'skipped';

const SR_MARK: Record<Mark, string> = { done: 'terminé', current: 'en cours', todo: 'à venir', failed: 'échec', skipped: 'écarté' };

/** Durée lisible : « 1,4 s ». */
export const seconds = (ms: number) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;

function MarkIcon({ mark }: { mark: Mark }) {
  if (mark === 'done') return <Check className="rp-mark rp-ok" aria-hidden="true" />;
  if (mark === 'failed') return <X className="rp-mark rp-ko" aria-hidden="true" />;
  if (mark === 'skipped') return <Minus className="rp-mark rp-off" aria-hidden="true" />;
  if (mark === 'current') return <span className="rp-mark spinner" aria-hidden="true" />;
  return <Circle className="rp-mark rp-off" aria-hidden="true" />;
}

function relayView(state: RelayState, ms: number | undefined, winner: boolean, step: ConnectStep): { mark: Mark; text: string } {
  if (state === 'ok') return { mark: 'done', text: `Répond en ${seconds(ms ?? 0)}${winner ? ' · retenu' : ''}` };
  if (state === 'failed') return { mark: 'failed', text: 'Ne répond pas' };
  if (state === 'skipped') return { mark: 'skipped', text: 'Écarté, déjà essayé' };
  if (step === 'module') return { mark: 'todo', text: 'En attente' };
  if (step === 'error') return { mark: 'skipped', text: 'Non essayé' };
  return { mark: 'current', text: 'Connexion…' };
}

/** Préparation d'une partie en direct : étape en cours et réponse de chaque relais. */
export function RelayProgress({ progress }: { progress: ConnectProgress }) {
  const { step, relays, winner } = progress;
  const failed = step === 'error';
  const relaysTried = relays.some((r) => r.state === 'failed' || r.state === 'ok');
  const current = failed ? (relaysTried ? 1 : 0) : Math.max(0, STEPS.findIndex(([s]) => s === step));
  const headline = failed
    ? relaysTried ? 'Aucun relais ne répond' : 'Chargement impossible'
    : `Préparation de la partie · étape ${current + 1} sur ${STEPS.length}`;

  return (
    <div className="relay-progress">
      <p className="lobby-pin-label" aria-live="polite">{headline}</p>
      <ol className="rp-steps">
        {STEPS.map(([s, label], i) => {
          const mark: Mark = i < current ? 'done' : i > current ? 'todo' : failed ? 'failed' : 'current';
          return (
            <li key={s} className={`rp-step is-${mark}`}>
              <MarkIcon mark={mark} />
              <span>{label}<span className="sr-only"> : {SR_MARK[mark]}</span></span>
              {s === 'relays' && (
                <ul className="rp-relays" aria-label="Relais">
                  {BROKERS.map((b, k) => {
                    const r = relays[k];
                    const v = relayView(r.state, r.ms, k === winner, step);
                    return (
                      <li key={b.name} className={`rp-relay${k === winner ? ' is-winner' : ''}`}>
                        <MarkIcon mark={v.mark} />
                        <span className="rp-name">{b.name}</span>
                        <span>{v.text}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
