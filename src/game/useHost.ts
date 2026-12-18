import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { playMusic, stopMusic } from '../audio/music';
import { sfx } from '../audio/sfx';
import { unlockAudio } from '../audio/engine';
import { saveSession } from '../lib/store';
import type { Quiz } from '../lib/types';
import { isBusy, topics, type PlayerMessage } from '../live/protocol';
import { BROKERS, loadMqtt, makePin, openLink, type Link } from '../live/transport';
import { HostEngine, type HostOptions } from './hostEngine';

export type HostStatus = 'connecting' | 'online' | 'offline' | 'error';

/** Étapes de la préparation d'une partie, affichées dans le salon d'attente. */
export type ConnectStep = 'module' | 'relays' | 'pin' | 'done' | 'error';
export type RelayState = 'skipped' | 'trying' | 'ok' | 'failed';

export interface ConnectProgress {
  step: ConnectStep;
  /** État de chaque relais, dans l'ordre de BROKERS ; `ms` : délai de réponse. */
  relays: { state: RelayState; ms?: number }[];
  /** Relais retenu (le premier qui a répondu), -1 tant qu'aucun n'a répondu. */
  winner: number;
}

const initialProgress = (exclude: number[]): ConnectProgress => ({
  step: 'module',
  relays: BROKERS.map((_, i) => ({ state: exclude.includes(i) ? 'skipped' : 'trying' })),
  winner: -1,
});

/** Tire quelques codes au hasard et garde le premier qu'aucune partie en cours n'occupe sur ce relais. */
async function freePin(l: Link, broker: number): Promise<string> {
  for (let round = 0; round < 3; round++) {
    const pins = [...new Set(Array.from({ length: 4 }, () => makePin(broker)))];
    const retained = await l.probe(pins.map((p) => topics(p).state));
    const free = pins.find((p) => !isBusy(retained[topics(p).state]));
    if (free) return free;
  }
  return makePin(broker);
}

/** Libère le code sur le relais (après l'éventuel état final), puis ferme la connexion. */
function release(l: Link | null, pin: string, finalState?: unknown) {
  if (!l) return;
  if (pin) {
    const t = topics(pin);
    if (finalState) l.publish(t.state, finalState, false);
    l.clearRetained(t.state);
  }
  window.setTimeout(() => l.close(), 500);
}

export function useHost(quiz: Quiz, opts: HostOptions) {
  const engine = useRef<HostEngine>(null as unknown as HostEngine);
  if (!engine.current) engine.current = new HostEngine(quiz, opts);
  const [, render] = useReducer((x: number) => x + 1, 0);
  const [status, setStatus] = useState<HostStatus>('connecting');
  const [pin, setPin] = useState('');
  const [broker, setBroker] = useState(0);
  const [progress, setProgress] = useState<ConnectProgress>(() => initialProgress([]));
  const link = useRef<Link | null>(null);
  const pinRef = useRef('');
  const pending = useRef(0);
  /** Numéro de la tentative de connexion en cours : les résultats d'une tentative dépassée sont ignorés. */
  const attempt = useRef(0);
  /** Relais déjà proposés via « Changer de relais ». */
  const tried = useRef(new Set<number>());

  /** Diffuse l'état (regroupe les envois rapprochés). */
  const publish = useCallback((immediate = false) => {
    const send = () => {
      pending.current = 0;
      if (link.current && pinRef.current) link.current.publish(topics(pinRef.current).state, engine.current.snapshot(), true);
    };
    if (immediate) {
      window.clearTimeout(pending.current);
      send();
    } else if (!pending.current) pending.current = window.setTimeout(send, 150);
  }, []);

  /** Prépare la partie : charge MQTT.js, interroge tous les relais à la fois (sauf `exclude`), garde le premier qui répond, puis réserve un code libre. */
  const connect = useCallback(async (exclude: number[]) => {
    const me = ++attempt.current;
    const stale = () => me !== attempt.current;
    const setStep = (step: ConnectStep, winner?: number) => !stale() && setProgress((p) => ({ ...p, step, winner: winner ?? p.winner }));
    const setRelay = (i: number, r: ConnectProgress['relays'][number]) => !stale() && setProgress((p) => ({ ...p, relays: p.relays.map((x, k) => (k === i ? r : x)) }));
    const fail = () => {
      if (stale()) return;
      setStep('error');
      setStatus('error');
    };

    release(link.current, pinRef.current);
    link.current = null;
    pinRef.current = '';
    setPin('');
    setStatus('connecting');
    setProgress(initialProgress(exclude));

    try {
      await loadMqtt();
    } catch {
      return fail();
    }
    if (stale()) return;
    setStep('relays');

    const t0 = performance.now();
    let chosen = -1;
    const candidates = BROKERS.map((_, i) => i).filter((i) => !exclude.includes(i));
    const won = await new Promise<{ l: Link; i: number } | null>((resolve) => {
      let left = candidates.length;
      if (!left) resolve(null);
      for (const i of candidates) {
        openLink(i, (s) => {
          if (!stale() && i === chosen) setStatus(s === 'online' ? 'online' : s === 'offline' ? 'offline' : 'connecting');
        })
          .then(
            (l) => {
              setRelay(i, { state: 'ok', ms: Math.round(performance.now() - t0) });
              if (chosen < 0 && !stale()) {
                chosen = i;
                resolve({ l, i });
              } else l.close();
            },
            () => setRelay(i, { state: 'failed' }),
          )
          .finally(() => {
            if (--left === 0) resolve(null);
          });
      }
    });
    if (stale()) return won?.l.close();
    if (!won) return fail();

    const { l, i } = won;
    setBroker(i);
    setStep('pin', i);
    const p = await freePin(l, i);
    if (stale()) return l.close();

    pinRef.current = p;
    link.current = l;
    l.subscribe(topics(p).inbox, (_t, data) => {
      // Un joueur qui arrive demande l'état : on le rediffuse (envois regroupés)
      if ((data as PlayerMessage)?.t === 'hello') return publish();
      const ev = engine.current.receive(data as PlayerMessage);
      if (ev === 'joined') sfx.join();
      if (ev) {
        publish();
        render();
      }
    });
    setPin(p);
    setStatus('online');
    setStep('done');
    publish(true);
    if (engine.current.phase === 'lobby') playMusic('lobby');
  }, [publish]);

  useEffect(() => {
    void connect([]);
    return () => {
      attempt.current++;
      stopMusic(0.2);
      if (link.current && pinRef.current) {
        engine.current.phase = 'closed';
        release(link.current, pinRef.current, engine.current.snapshot());
      }
      link.current = null;
      pinRef.current = '';
    };
  }, [connect]);

  /** Relais suivant : écarte le relais actuel et ceux déjà essayés (tous essayés : on recommence). */
  const changeRelay = useCallback(() => {
    tried.current.add(broker);
    if (tried.current.size >= BROKERS.length) tried.current = new Set([broker]);
    void connect([...tried.current]);
  }, [broker, connect]);

  const retry = useCallback(() => {
    tried.current.clear();
    void connect([]);
  }, [connect]);

  // Horloge de la partie : fin de l'introduction, fin du temps, tout le monde a répondu
  useEffect(() => {
    const id = window.setInterval(() => {
      const e = engine.current;
      const now = Date.now();
      if (e.phase === 'intro' && now >= e.introEndsAt) {
        e.startQuestion(now);
        playMusic('question');
        publish(true);
        render();
      } else if (e.phase === 'question' && !e.paused && (now >= e.deadline || e.allAnswered())) {
        const timeUp = now >= e.deadline;
        e.reveal();
        stopMusic(0.15);
        if (timeUp) sfx.gong();
        else sfx.allAnswered();
        saveResults(e);
        publish(true);
        render();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [publish]);

  const start = useCallback(() => {
    unlockAudio();
    stopMusic(0.3);
    sfx.whoosh();
    engine.current.startIntro(0);
    publish(true);
    render();
  }, [publish]);

  const next = useCallback(() => {
    const e = engine.current;
    if (e.phase === 'reveal' && !e.isLast) e.phase = 'scoreboard';
    else if (e.phase === 'reveal' && e.isLast) {
      e.phase = 'podium';
      saveResults(e);
    } else if (e.phase === 'scoreboard') {
      sfx.whoosh();
      e.startIntro(e.qi + 1);
    } else return;
    publish(true);
    render();
  }, [publish]);

  /** Arrête le chrono : correction immédiate, les réponses reçues comptent. */
  const stopTimer = useCallback(() => {
    const e = engine.current;
    if (e.phase !== 'question') return;
    e.resume();
    e.deadline = Date.now();
  }, []);

  /** Met en pause ou relance le chrono. */
  const togglePause = useCallback(() => {
    const e = engine.current;
    if (e.phase !== 'question') return;
    if (e.paused) {
      e.resume();
      playMusic('question');
    } else {
      e.pause();
      stopMusic(0.2);
    }
    publish(true);
    render();
  }, [publish]);

  /** Passe la question : elle ne compte pour personne. */
  const skipQuestion = useCallback(() => {
    const e = engine.current;
    if (e.phase !== 'intro' && e.phase !== 'question') return;
    stopMusic(0.2);
    sfx.whoosh();
    if (e.skipQuestion()) saveResults(e);
    publish(true);
    render();
  }, [publish]);

  const kick = useCallback((pid: string) => {
    engine.current.kick(pid);
    publish();
    render();
  }, [publish]);

  const lobbyMusic = useCallback(() => {
    unlockAudio();
    if (engine.current.phase === 'lobby') playMusic('lobby');
  }, []);

  return { engine: engine.current, status, pin, broker, progress, start, next, stopTimer, togglePause, skipQuestion, kick, lobbyMusic, changeRelay, retry };
}

/** Enregistre les résultats, sauf si toutes les questions jouées ont été passées. */
function saveResults(e: HostEngine) {
  const s = e.toSession();
  if (s.quiz.questions.length) saveSession(s);
}
