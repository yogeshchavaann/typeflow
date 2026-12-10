import { useCallback, useEffect, useRef, useState } from 'react';
import { calculateStats } from '../utils/stats';

export function useTypingEngine({ text, mode, duration, wordLimit, onComplete }) {
  const [typed, setTyped] = useState('');
  const [remaining, setRemaining] = useState(duration);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startedAt = useRef(null);
  const completed = useRef(false);
  const typedRef = useRef('');
  const onCompleteRef = useRef(onComplete);
  const target = text || '';

  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);

  const finish = useCallback((finalTyped, seconds) => {
    if (completed.current) return;
    completed.current = true;
    setFinished(true);
    setRunning(false);
    const stats = calculateStats({ typed: finalTyped, target, elapsedSeconds: seconds });
    onCompleteRef.current?.({ ...stats, duration: Math.round(seconds), text: target, date: new Date().toISOString() });
  }, [target]);

  const reset = useCallback(() => {
    typedRef.current = '';
    startedAt.current = null;
    completed.current = false;
    setTyped('');
    setRemaining(duration);
    setRunning(false);
    setFinished(false);
    setElapsed(0);
  }, [duration]);

  useEffect(() => {
    if (!running || finished) return undefined;
    const timer = window.setInterval(() => {
      const seconds = (Date.now() - startedAt.current) / 1000;
      setElapsed(seconds);
      if (mode === 'time') {
        const left = Math.max(0, duration - Math.floor(seconds));
        setRemaining(left);
        if (left <= 0) finish(typedRef.current, duration);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [running, finished, duration, mode, finish]);

  const handleChange = useCallback((value) => {
    if (completed.current || value.length > target.length) return;
    if (!running && value.length) {
      startedAt.current = Date.now();
      setRunning(true);
    }
    typedRef.current = value;
    setTyped(value);
    const seconds = startedAt.current ? (Date.now() - startedAt.current) / 1000 : 0;
    setElapsed(seconds);
    if (mode === 'words' && value.trim().split(/\\s+/).filter(Boolean).length >= wordLimit && value.endsWith(' ')) {
      finish(value, Math.max(seconds, 0.1));
    } else if (value.length >= target.length) {
      finish(value, Math.max(seconds, 0.1));
    }
  }, [running, mode, wordLimit, target.length, finish]);

  const stats = calculateStats({ typed, target, elapsedSeconds: elapsed });
  return { typed, setTyped: handleChange, remaining, running, finished, elapsed, stats, reset };
}
