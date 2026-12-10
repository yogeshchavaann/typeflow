import React, { useMemo, useState } from 'react';
import { ArrowRight, Infinity, RotateCcw } from 'lucide-react';
import TypingTest from './TypingTest';
import { paragraphs } from '../data/content';

export default function EndlessPractice({ onComplete }) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState([]);
  const current = paragraphs[index % paragraphs.length];
  const averageWpm = results.length ? Math.round(results.reduce((sum, item) => sum + item.wpm, 0) / results.length) : 0;
  const averageAccuracy = results.length ? (results.reduce((sum, item) => sum + item.accuracy, 0) / results.length).toFixed(1) : '—';
  const handleComplete = result => {
    setResults(old => [...old, { ...result, paragraph: current.title, number: index + 1 }]);
    onComplete?.(result);
  };
  const next = () => setIndex(value => value + 1);
  const resetSession = () => { setIndex(0); setResults([]); };

  return <div className="wrap page-pad endless-page">
    <div className="page-intro"><span className="eyebrow">NO CLOCK. NO RUSH.</span><h1>Stay in the <em>flow.</em></h1><p>Type one paragraph, see how you did, then move straight to the next. Keep going for as long as you like.</p></div>
    <div className="endless-summary">
      <div><strong>{index + 1}</strong><span>paragraph</span></div>
      <div><strong>{averageWpm || '—'}</strong><span>average WPM</span></div>
      <div><strong>{averageAccuracy}{averageAccuracy === '—' ? '' : '%'}</strong><span>average accuracy</span></div>
      <div><strong>{results.length}</strong><span>completed</span></div>
    </div>
    {results.length > 0 && <section className="paragraph-results panel">
      <div className="panel-heading"><h3>Session results</h3><span>{results.length} paragraph{results.length === 1 ? '' : 's'} completed</span></div>
      <div className="paragraph-result-list">{results.map((result, i) => <div className="paragraph-result-row" key={i}><span className="result-number">{String(i + 1).padStart(2, '0')}</span><span className="result-paragraph">{result.paragraph}</span><strong>{result.wpm} <small>WPM</small></strong><span>{result.accuracy}% <small>accuracy</small></span><span>{result.errors} <small>errors</small></span></div>)}</div>
    </section>}
    <div className="endless-current"><div className="endless-current-heading"><div><span className="eyebrow">UP NEXT · {current.level}</span><h2>{current.title}</h2></div><span className="endless-infinity"><Infinity size={21}/> Unlimited</span></div>
      <TypingTest key={index} initialText={current.text} title="Continuous practice" unlimited onComplete={handleComplete}/>
      {results.length > index && <div className="next-paragraph"><div><strong>Paragraph complete.</strong><span>Take a breath, then keep your rhythm going.</span></div><button className="button button-dark" onClick={next}>Next paragraph <ArrowRight size={15}/></button></div>}
    </div>
    <div className="endless-actions"><span>Progress is saved to your local statistics after every paragraph.</span><button className="text-button" onClick={resetSession}><RotateCcw size={14}/> Restart session</button></div>
  </div>;
}
