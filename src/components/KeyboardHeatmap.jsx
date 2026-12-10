import React from 'react';
import { getKeyboardStats, getWeakKeys } from '../utils/stats';

const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

export default function KeyboardHeatmap({ history }) {
  const stats = getKeyboardStats(history);
  const weak = getWeakKeys(history).filter(item => item.attempts >= 3);
  const keys = Object.keys(stats);
  const hasData = keys.length > 0;

  const stateFor = key => {
    const item = stats[key];
    if (!item) return 'untracked';
    if (item.attempts < 3) return 'sample';
    const accuracy = 1 - item.errors / item.attempts;
    if (accuracy >= 0.97) return 'strong';
    if (accuracy >= 0.90) return 'good';
    if (accuracy >= 0.80) return 'fair';
    return 'weak';
  };

  return <section className="panel keyboard-panel">
    <div className="panel-heading"><div><h3>Keyboard accuracy</h3><p className="keyboard-subtitle">Your key-by-key performance across completed tests.</p></div><span>{keys.length ? keys.length + ' keys tracked' : 'Awaiting data'}</span></div>
    <div className="keyboard-legend"><span><i className="legend-dot strong"/> Strong</span><span><i className="legend-dot good"/> Good</span><span><i className="legend-dot fair"/> Needs practice</span><span><i className="legend-dot weak"/> Weak</span></div>
    <div className="keyboard-map" aria-label="Keyboard accuracy heatmap">
      {rows.map((row, index) => <div className={'keyboard-row keyboard-row-' + index} key={row}>{[...row].map(key => {
        const item = stats[key];
        const accuracy = item ? Math.round((1 - item.errors / Math.max(item.attempts, 1)) * 100) : null;
        return <div className={'heat-key ' + stateFor(key)} key={key} title={item ? key.toUpperCase() + ': ' + accuracy + '% accuracy (' + item.attempts + ' attempts)' : key.toUpperCase() + ': not yet measured'}><kbd>{key}</kbd>{item && <small>{accuracy}%</small>}</div>;
      })}</div>)}
    </div>
    {!hasData ? <div className="empty-state keyboard-empty">Complete a typing test to start building your keyboard heatmap.</div> : weak.length ? <div className="weak-key-insights"><strong>Keys to revisit</strong><div>{weak.slice(0,5).map(item => <span key={item.key}><kbd>{item.key}</kbd>{item.accuracy}% accuracy</span>)}</div></div> : <div className="keyboard-empty">Keep practising. Key insights appear after at least three attempts per key.</div>}
    <p className="keyboard-footnote">Only letters you actually typed are measured. Results are stored locally in this browser.</p>
  </section>;
}
