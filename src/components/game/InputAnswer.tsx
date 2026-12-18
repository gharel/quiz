import { ArrowDown, ArrowUp, GripVertical, Minus, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { sliderStart, type PlayQuestion } from '../../lib/play';
import { formatValue } from '../../lib/quizMeta';
import type { AnswerValue } from '../../lib/types';

interface Props {
  q: PlayQuestion;
  onSubmit: (v: AnswerValue) => void;
  disabled?: boolean;
}

export function TextAnswer({ q: _q, onSubmit, disabled }: Props) {
  const [v, setV] = useState('');
  void _q;
  return (
    <form className="pad-form" onSubmit={(e) => { e.preventDefault(); if (v.trim()) onSubmit(v.trim()); }}>
      <label className="field">
        <span className="field-label">Votre réponse</span>
        <input className="input input-xl" value={v} onChange={(e) => setV(e.target.value)} maxLength={80} autoComplete="off" autoCapitalize="off" spellCheck={false} disabled={disabled} autoFocus placeholder="Tapez votre réponse…" />
      </label>
      <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={disabled || !v.trim()}>Valider ma réponse</button>
    </form>
  );
}

export function SliderAnswer({ q, onSubmit, disabled }: Props) {
  const s = q.slider!;
  const [v, setV] = useState(() => sliderStart(s));
  const track = useRef<HTMLDivElement>(null);
  const clamp = (n: number) => Math.min(s.max, Math.max(s.min, Number((Math.round((n - s.min) / s.step) * s.step + s.min).toFixed(6))));
  const nudge = (d: number) => setV((x) => clamp(x + d * s.step));
  const pct = s.max > s.min ? ((v - s.min) / (s.max - s.min)) * 100 : 0;
  /** Glisser-déposer : la valeur suit le doigt ou la souris le long de la piste. */
  const fromPointer = (e: React.PointerEvent) => {
    const r = track.current?.getBoundingClientRect();
    if (!r || !r.width) return;
    setV(clamp(s.min + Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (s.max - s.min)));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const big = Math.max(s.step, (s.max - s.min) / 10);
    const to = { ArrowLeft: v - s.step, ArrowDown: v - s.step, ArrowRight: v + s.step, ArrowUp: v + s.step, PageDown: v - big, PageUp: v + big, Home: s.min, End: s.max }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setV(clamp(to));
  };
  return (
    <div className="pad-form">
      <output className="slider-value" aria-live="polite">{formatValue(v)}{s.unit ? <small> {s.unit}</small> : null}</output>
      <div className="slider-row">
        <button type="button" className="btn btn-icon btn-secondary" onClick={() => nudge(-1)} disabled={disabled || v <= s.min} aria-label="Diminuer"><Minus /></button>
        <div
          ref={track}
          className="slider-track"
          onPointerDown={(e) => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) fromPointer(e); }}
        >
          <span className="slider-fill" style={{ width: `${pct}%` }} />
          <span
            className="slider-thumb"
            style={{ left: `${pct}%` }}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label="Valeur"
            aria-valuemin={s.min}
            aria-valuemax={s.max}
            aria-valuenow={v}
            aria-disabled={disabled}
            onKeyDown={disabled ? undefined : onKey}
          />
        </div>
        <button type="button" className="btn btn-icon btn-secondary" onClick={() => nudge(1)} disabled={disabled || v >= s.max} aria-label="Augmenter"><Plus /></button>
      </div>
      <div className="slider-bounds"><span>{formatValue(s.min)}</span><span>{formatValue(s.max)}</span></div>
      <button type="button" className="btn btn-primary btn-lg btn-block" disabled={disabled} onClick={() => onSubmit(v)}>Valider ma réponse</button>
    </div>
  );
}

export function OrderAnswer({ q, onSubmit, disabled }: Props) {
  const [list, setList] = useState(() => q.items ?? []);
  const [drag, setDrag] = useState<number | null>(null);
  const rows = useRef(new Map<number, HTMLLIElement>());
  const move = (from: number, to: number) =>
    setList((l) => {
      if (to < 0 || to >= l.length) return l;
      const c = [...l];
      [c[from], c[to]] = [c[to], c[from]];
      return c;
    });
  /** Glisser-déposer : la ligne saisie prend la place qui correspond à la position du doigt ou de la souris. */
  const onMove = (e: React.PointerEvent) => {
    if (drag === null) return;
    const id = drag;
    setList((l) => {
      const others = l.filter((x) => x.i !== id);
      const at = others.filter((x) => {
        const r = rows.current.get(x.i)?.getBoundingClientRect();
        return r ? e.clientY > r.top + r.height / 2 : false;
      }).length;
      const mine = l.find((x) => x.i === id)!;
      const next = [...others.slice(0, at), mine, ...others.slice(at)];
      return next.every((x, k) => x === l[k]) ? l : next;
    });
  };
  return (
    <div className="pad-form">
      <ol className="order-list" onPointerMove={onMove} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}>
        {list.map((it, pos) => (
          <li
            key={it.i}
            ref={(el) => { if (el) rows.current.set(it.i, el); else rows.current.delete(it.i); }}
            className={`order-item${drag === it.i ? ' is-dragging' : ''}`}
            onPointerDown={(e) => {
              if (disabled || (e.target as HTMLElement).closest('button')) return;
              // La capture est posée sur la liste : déplacer une ligne dans le DOM la ferait perdre à la ligne
              e.currentTarget.parentElement!.setPointerCapture(e.pointerId);
              setDrag(it.i);
            }}
          >
            <GripVertical className="order-grip" aria-hidden="true" />
            <span className="order-pos">{pos + 1}</span>
            <span className="order-label">{it.label}</span>
            <span className="order-btns">
              <button type="button" className="btn btn-icon btn-sm" onClick={() => move(pos, pos - 1)} disabled={disabled || pos === 0} aria-label={`Monter « ${it.label} »`}><ArrowUp /></button>
              <button type="button" className="btn btn-icon btn-sm" onClick={() => move(pos, pos + 1)} disabled={disabled || pos === list.length - 1} aria-label={`Descendre « ${it.label} »`}><ArrowDown /></button>
            </span>
          </li>
        ))}
      </ol>
      <p className="muted order-hint">Glissez les lignes pour les remettre dans l’ordre.</p>
      <button type="button" className="btn btn-primary btn-lg btn-block" disabled={disabled} onClick={() => onSubmit(list.map((x) => x.i))}>Valider cet ordre</button>
    </div>
  );
}
