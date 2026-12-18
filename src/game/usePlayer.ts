import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnswerValue } from '../lib/types';
import { uid } from '../lib/util';
import { randomAvatar } from '../components/avatars/Avatar';
import { topics, type PublicState } from '../live/protocol';
import { brokerFromPin, openLink, type Link } from '../live/transport';

export type PlayerStatus = 'connecting' | 'online' | 'offline' | 'notfound' | 'error';

function playerId(): string {
  try {
    let id = localStorage.getItem('skq.pid');
    if (!id) {
      id = uid(12);
      localStorage.setItem('skq.pid', id);
    }
    return id;
  } catch {
    return uid(12);
  }
}

export function usePlayer(pin: string) {
  const pid = useRef(playerId()).current;
  const [status, setStatus] = useState<PlayerStatus>('connecting');
  const [state, setState] = useState<PublicState | null>(null);
  const [name, setName] = useState('');
  const [avatar, setAvatarState] = useState(() => randomAvatar());
  const avatarRef = useRef(avatar);
  const [answers, setAnswers] = useState<Record<number, AnswerValue>>({});
  const [deadline, setDeadline] = useState<number | null>(null);
  const link = useRef<Link | null>(null);
  const qSeen = useRef<{ qi: number; at: number } | null>(null);
  const gid = useRef('');
  const nameRef = useRef('');

  useEffect(() => {
    let alive = true;
    let notFoundTimer = 0;
    let helloTimer = 0;
    openLink(brokerFromPin(pin), (s) => {
      if (!alive) return;
      setStatus((prev) => (prev === 'notfound' ? prev : s === 'online' ? 'online' : s === 'offline' ? 'offline' : 'connecting'));
      // Reconnecté : l'état a pu changer entre-temps, on le redemande
      if (s === 'online' && link.current) link.current.publish(topics(pin).inbox, { t: 'hello', pid });
    })
      .then((l) => {
        if (!alive) return l.close();
        link.current = l;
        setStatus('online');
        notFoundTimer = window.setTimeout(() => alive && setStatus((s) => (s === 'online' && !gid.current ? 'notfound' : s)), 7000);
        // Le relais peut ne pas avoir conservé l'état (EMQX) : on le demande à l'animateur jusqu'à le recevoir
        const hello = () => {
          if (!alive || gid.current) return window.clearInterval(helloTimer);
          l.publish(topics(pin).inbox, { t: 'hello', pid });
        };
        helloTimer = window.setInterval(hello, 2000);
        l.subscribe(topics(pin).state, (_t, data) => {
          const st = data as PublicState;
          if (!st || st.v !== 1) return;
          if (st.gid !== gid.current) {
            gid.current = st.gid;
            setAnswers({});
          }
          setStatus((s) => (s === 'notfound' ? 'online' : s));
          if (st.phase === 'question') {
            if (!qSeen.current || qSeen.current.qi !== st.qi) qSeen.current = { qi: st.qi, at: Date.now() };
            // En pause, le temps restant est figé : pas d'échéance qui s'écoule
            setDeadline(st.paused ? null : Date.now() + (st.endsIn ?? 0));
          } else setDeadline(null);
          setState(st);
        });
        hello();
      })
      .catch(() => alive && setStatus('error'));
    return () => {
      alive = false;
      window.clearTimeout(notFoundTimer);
      window.clearInterval(helloTimer);
      link.current?.close();
      link.current = null;
    };
  }, [pin, pid]);

  const joined = !!state && !!state.roster[pid];
  const kicked = !!state?.kicked?.includes(pid);

  // Renvoie l'inscription tant que l'animateur ne l'a pas prise en compte
  useEffect(() => {
    if (!nameRef.current || joined || kicked || !link.current || status !== 'online') return;
    const send = () => link.current?.publish(topics(pin).inbox, { t: 'join', pid, name: nameRef.current, avatar: avatarRef.current });
    send();
    const id = window.setInterval(send, 2500);
    return () => window.clearInterval(id);
  }, [name, joined, kicked, status, pin, pid]);

  const join = useCallback((n: string) => {
    nameRef.current = n.trim().slice(0, 20);
    setName(nameRef.current);
  }, []);

  /** Change d'animal (avant ou après l'inscription). */
  const setAvatar = useCallback((a: string) => {
    avatarRef.current = a;
    setAvatarState(a);
    if (nameRef.current && link.current) link.current.publish(topics(pin).inbox, { t: 'join', pid, name: nameRef.current, avatar: a });
  }, [pin, pid]);

  const answer = useCallback((value: AnswerValue) => {
    if (!state || state.phase !== 'question' || state.paused || answers[state.qi] !== undefined) return;
    const ms = qSeen.current?.qi === state.qi ? Date.now() - qSeen.current.at : 0;
    setAnswers((a) => ({ ...a, [state.qi]: value }));
    link.current?.publish(topics(pin).inbox, { t: 'answer', pid, qi: state.qi, value, ms });
  }, [state, answers, pin, pid]);

  const leave = useCallback(() => {
    link.current?.publish(topics(pin).inbox, { t: 'leave', pid });
  }, [pin, pid]);

  return { pid, status, state, name, avatar, joined, kicked, answers, deadline, join, setAvatar, answer, leave };
}
