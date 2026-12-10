import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Keyboard, ArrowRight } from 'lucide-react';
import { useTypingEngine } from '../hooks/useTypingEngine';

export default function TypingTest({ initialText, onComplete, title = 'Typing test', unlimited = false }) {
  const [mode, setMode] = useState('time');
  const [duration, setDuration] = useState(30);
  const [wordLimit, setWordLimit] = useState(25);
  const [custom, setCustom] = useState('');
  const [customOpen, setCustomOpen] = useState(false);
  const [seed, setSeed] = useState(0);
  const inputRef = useRef(null);
  const text = useMemo(() => custom.trim() || initialText, [custom, initialText, seed]);
  const activeMode = unlimited ? 'flow' : mode;
  const engine = useTypingEngine({ text, mode: activeMode, duration, wordLimit, onComplete });
  const { typed, setTyped, remaining, running, finished, elapsed, stats, reset } = engine;

  useEffect(() => { reset(); }, [seed, text, mode, duration, wordLimit]); // eslint-disable-line
  useEffect(() => {
    const focus = () => inputRef.current?.focus();
    window.addEventListener('keydown', focus);
    return () => window.removeEventListener('keydown', focus);
  }, []);

  const restart = () => { reset(); setSeed(s => s + 1); inputRef.current?.focus(); };
  const typedChars = [...typed];
  const chars = [...text];
  const liveWpm = Math.round((stats.correct / 5) / (Math.max(elapsed, 1) / 60));

  return <section className="test-shell">
    <div className="test-topline"><span className="eyebrow">{title}</span><span className="live-indicator">{running ? '● LIVE' : finished ? 'COMPLETE' : 'READY'}</span></div>
    {!unlimited && <div className="mode-toolbar">
      <div className="segmented">
        <button className={mode === 'time' ? 'selected' : ''} onClick={() => setMode('time')}>time</button>
        <button className={mode === 'words' ? 'selected' : ''} onClick={() => setMode('words')}>words</button>
      </div>
      <div className="option-group">
        {(mode === 'time' ? [15, 30, 60, 120] : [10, 25, 50, 100]).map(value =>
          <button key={value} className={(mode === 'time' ? duration : wordLimit) === value ? 'option selected' : 'option'} onClick={() => mode === 'time' ? setDuration(value) : setWordLimit(value)}>{value}</button>
        )}
      </div>
      <button className="icon-button" title="Restart test" onClick={restart}><RotateCcw size={16}/></button>
    </div>}
    <div className="test-metrics">
      <div><strong>{unlimited ? Math.floor(elapsed / 60) + ':' + String(Math.floor(elapsed % 60)).padStart(2, '0') : mode === 'time' ? remaining : Math.max(0, wordLimit - typed.trim().split(/\\s+/).filter(Boolean).length)}</strong><span>{unlimited ? 'elapsed' : mode === 'time' ? 'seconds' : 'words left'}</span></div>
      <div><strong>{liveWpm}</strong><span>live wpm</span></div>
      <div><strong>{stats.accuracy}%</strong><span>accuracy</span></div>
      <div><strong>{stats.errors}</strong><span>errors</span></div>
    </div>
    <div className="typing-area" onClick={() => inputRef.current?.focus()}>
      <div className="text-display" aria-label="Text to type">
        {chars.map((char, index) => {
          const typedChar = typedChars[index];
          const state = typedChar === undefined ? '' : typedChar === char ? 'correct-char' : 'wrong-char';
          return <span key={index} className={state + (index === typedChars.length ? ' current-char' : '')}>{char === ' ' ? '\u00a0' : char}</span>;
        })}
      </div>
      <textarea ref={inputRef} className="typing-input" value={typed} onChange={e => setTyped(e.target.value)} onPaste={e => e.preventDefault()} spellCheck="false" autoCapitalize="off" autoComplete="off" aria-label="Type the displayed passage here" disabled={finished} />
      {!running && !finished && <div className="start-hint"><Keyboard size={14}/> Click here and start typing</div>}
    </div>
    {finished ? <div className="result-panel">
      <div><span className="eyebrow">TEST COMPLETE</span><h2>{stats.wpm} <small>WPM</small></h2></div>
      <div className="result-grid"><div><strong>{stats.accuracy}%</strong><span>accuracy</span></div><div><strong>{stats.rawWpm}</strong><span>raw WPM</span></div><div><strong>{stats.errors}</strong><span>errors</span></div><div><strong>{Math.round(elapsed)}s</strong><span>duration</span></div></div>
      <button className="button button-dark" onClick={restart}>Try again <RotateCcw size={15}/></button>
    </div> : <div className="test-bottom"><span>tab + enter to restart</span><button className="text-button" onClick={() => setCustomOpen(v => !v)}>Custom text <ArrowRight size={14}/></button></div>}
    {customOpen && <div className="custom-box"><textarea placeholder="Paste or write your own practice text..." value={custom} onChange={e => setCustom(e.target.value)} /><button className="button button-dark" onClick={restart}>Use this text</button></div>}
    <div className="test-note">{unlimited ? 'No timer. Finish the paragraph at your own pace.' : 'Tip: accuracy first. Speed follows.'}</div>
  </section>;
}
