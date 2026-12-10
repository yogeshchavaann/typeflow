import React, { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, ChartNoAxesCombined, Clock3, Flame, Keyboard, RotateCcw, Target, Trophy, Coffee, Download, Trash2 } from 'lucide-react';
import { Layout } from './components/Layout';
import TypingTest from './components/TypingTest';
import EndlessPractice from './components/EndlessPractice';
import StatsCards from './components/StatsCards';
import KeyboardHeatmap from './components/KeyboardHeatmap';
import { dailyChallenge, lessons, paragraphs } from './data/content';
import { loadData, saveData, saveResult } from './utils/storage';
import { getWeakKeys } from './utils/stats';

function App() {
  const [data, setData] = useState(loadData);
  useEffect(() => saveData(data), [data]);
  const updateTheme = () => setData(d => ({ ...d, theme: d.theme === 'light' ? 'dark' : 'light' }));
  const onComplete = result => setData(current => saveResult(result, current));
  const history = data.history || [];
  const weakKeys = getWeakKeys(history);
  const streak = useMemo(() => {
    const days = new Set(history.map(item => new Date(item.date).toDateString()));
    let count = 0; const day = new Date();
    if (!days.has(day.toDateString())) day.setDate(day.getDate() - 1);
    while (days.has(day.toDateString())) { count++; day.setDate(day.getDate() - 1); }
    return count;
  }, [history]);
  return <div data-theme={data.theme}><Layout theme={data.theme} onToggleTheme={updateTheme}>
    <Routes>
      <Route path="/" element={<Home history={history} bestWpm={data.bestWpm} streak={streak} onComplete={onComplete}/>}/>
      <Route path="/practice" element={<Practice onComplete={onComplete}/>}/>
      <Route path="/endless" element={<EndlessPractice onComplete={onComplete}/>}/>
      <Route path="/lessons" element={<Lessons onComplete={onComplete}/>}/>
      <Route path="/paragraphs" element={<Paragraphs onComplete={onComplete}/>}/>
      <Route path="/challenges" element={<Challenge onComplete={onComplete}/>}/>
      <Route path="/statistics" element={<Statistics history={history} bestWpm={data.bestWpm} streak={streak} weakKeys={weakKeys} onClear={() => { if (confirm('Delete all local TypeFlow history?')) setData(d => ({ ...d, history: [], bestWpm: 0 })); }} />}/>
      <Route path="/about" element={<Info title="A quieter place to get faster" text="TypeFlow is a free, distraction-free typing practice space. It is built around a simple idea: useful practice should be immediate, thoughtful and accessible. No accounts, no ads and no unnecessary noise."/>}/>
      <Route path="/privacy" element={<Info title="Privacy, by default" text="TypeFlow does not require an account and does not send typing content or test history to a server. Practice history and preferences are stored locally in this browser using localStorage. Clearing your browser's site data will remove that history. Your data does not sync between devices. The website does not include advertising or third-party analytics."/>}/>
      <Route path="/contact" element={<Info title="Get in touch" text="Questions, ideas or feedback? Open an issue on the TypeFlow GitHub repository. We welcome thoughtful suggestions and bug reports." link="https://github.com/yogeshchavaann/typeflow" linkLabel="Visit GitHub"/>}/>
      <Route path="*" element={<div className="wrap page-pad"><h1>Page not found</h1><Link className="text-button" to="/">Back home</Link></div>}/>
    </Routes>
  </Layout></div>;
}

function Home({ history, bestWpm, streak, onComplete }) {
  return <>
    <section className="hero wrap"><div className="eyebrow"><span className="eyebrow-line"/> A LITTLE PRACTICE GOES A LONG WAY</div><h1>Find your <em>flow.</em></h1><p className="hero-copy">A calm space to practise typing, build accuracy and get a little faster every day.</p>
      <div className="hero-pills"><span><Keyboard size={14}/> No sign-up</span><span><Target size={14}/> Accuracy first</span><span><Coffee size={14}/> Always free</span></div>
    </section>
    <section className="wrap test-section"><TypingTest initialText={paragraphs[0].text} onComplete={onComplete}/></section>
    <section className="wrap quick-stats"><div><strong>{bestWpm || '—'}</strong><span>personal best WPM</span></div><div><strong>{history.length}</strong><span>tests completed</span></div><div><strong>{streak}</strong><span>day streak</span></div><Link to="/statistics" className="text-button">Your progress <ArrowRight size={15}/></Link></section>
    <section className="wrap explore-section"><div className="section-heading"><div><span className="eyebrow">MAKE IT A HABIT</span><h2>A little more practice.</h2></div><Link to="/practice" className="text-button">Explore all <ArrowRight size={15}/></Link></div>
      <div className="feature-grid">
        <Feature to="/endless" icon={<Clock3/>} title="Endless practice" text="Paragraph after paragraph. No timer, just your flow."/>
        <Feature to="/lessons" icon={<Keyboard/>} title="Key-by-key lessons" text="Build muscle memory, one row at a time."/>
        <Feature to="/paragraphs" icon={<BookOpen/>} title="Paragraph practice" text="Practise with thoughtful, real-world passages."/>
        <Feature to="/challenges" icon={<Flame/>} title="Daily challenge" text="A fresh passage to keep your fingers moving."/>
        <Feature to="/statistics" icon={<ChartNoAxesCombined/>} title="Your statistics" text="See your speed, accuracy and progress."/>
      </div>
    </section>
    <SupportSection/>
  </>;
}
function Feature({ to, icon, title, text }) { return <Link to={to} className="feature-card"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{text}</p><ArrowRight size={16} className="feature-arrow"/></Link>; }
function PageIntro({ eyebrow, title, description }) { return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>; }
function Practice({ onComplete }) { const [selected,setSelected] = useState(0); return <div className="wrap page-pad"><PageIntro eyebrow="PRACTICE" title="Make every word count." description="Choose a passage, settle in and practise at your own pace."/><div className="passage-list">{paragraphs.map((p,i)=><button key={p.title} className={'passage-card '+(selected===i?'active':'')} onClick={()=>setSelected(i)}><span className="passage-level">{p.level}</span><strong>{p.title}</strong><p>{p.text}</p></button>)}</div><TypingTest key={selected} initialText={paragraphs[selected].text} onComplete={onComplete}/></div>; }
function Lessons({ onComplete }) { const [selected,setSelected] = useState(lessons[0]); return <div className="wrap page-pad"><PageIntro eyebrow="GUIDED LEARNING" title="One key at a time." description="Start with the home row, then build confidence across the whole keyboard."/><div className="lesson-layout"><div className="lesson-list">{lessons.map(l=><button key={l.id} className={selected.id===l.id?'lesson-item active':'lesson-item'} onClick={()=>setSelected(l)}><span>{l.title}</span><small>{l.description}</small></button>)}</div><div className="lesson-detail"><span className="eyebrow">FOCUSED LESSON</span><h2>{selected.title}</h2><p>{selected.description}</p><div className="key-cloud">{[...selected.keys].map((k,i)=><kbd key={i}>{k === ' ' ? 'space' : k}</kbd>)}</div><TypingTest key={selected.id} initialText={selected.text} title={selected.title} onComplete={onComplete}/></div></div></div>; }
function Paragraphs({ onComplete }) { return <div className="wrap page-pad"><PageIntro eyebrow="PARAGRAPH LIBRARY" title="Words with a little substance." description="Practise with short passages on ideas, curiosity and everyday life."/><div className="paragraph-grid">{paragraphs.map((p,i)=><article className="paragraph-card" key={p.title}><span className="passage-level">{p.level} · {i+1}</span><h3>{p.title}</h3><p>{p.text}</p><a href="#practice" onClick={e=>{e.preventDefault();document.getElementById('practice-'+i)?.scrollIntoView({behavior:'smooth'});}} className="text-button">Practise this <ArrowRight size={14}/></a></article>)}</div>{paragraphs.map((p,i)=><div className="embedded-practice" id={'practice-'+i} key={p.title}><h2>{p.title}</h2><TypingTest initialText={p.text} onComplete={onComplete}/></div>)}</div>; }
function Challenge({ onComplete }) { return <div className="wrap page-pad"><PageIntro eyebrow="DAILY CHALLENGE" title="Show up for a minute." description="One shared passage. A small reason to come back tomorrow."/><div className="challenge-card"><div className="challenge-icon"><Flame size={24}/></div><span className="eyebrow">TODAY'S PASSAGE</span><h2>{dailyChallenge.title}</h2><p>{dailyChallenge.text}</p><TypingTest initialText={dailyChallenge.text} onComplete={onComplete}/></div></div>; }
function Statistics({ history, bestWpm, streak, weakKeys, onClear }) {
  const recent = [...history].reverse().slice(-20);
  const exportCsv = () => {
    const rows = [['Date','WPM','Raw WPM','Accuracy','Errors','Duration'],...history.map(x=>[x.date,x.wpm,x.rawWpm,x.accuracy,x.errors,x.duration])];
    const csv = rows.map(row=>row.map(v=>'"'+String(v ?? '').replaceAll('"','""')+'"').join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv'})); const a=document.createElement('a');a.href=url;a.download='typeflow-progress.csv';a.click();URL.revokeObjectURL(url);
  };
  return <div className="wrap page-pad"><PageIntro eyebrow="YOUR PROGRESS" title="Small steps, measured." description="Your practice history stays in this browser. No account needed."/><StatsCards history={history} bestWpm={bestWpm}/><div style={{marginTop:12}}><KeyboardHeatmap history={history}/></div><div className="dashboard-grid"><div className="panel chart-panel"><div className="panel-heading"><h3>Typing speed</h3><span>Last 20 tests</span></div>{recent.length ? <div className="chart-area"><svg viewBox="0 0 600 190" preserveAspectRatio="none"><polyline fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={recent.map((x,i)=>{const max=Math.max(...recent.map(y=>y.wpm),10);return (i/(Math.max(recent.length-1,1))*560+20)+','+(165-x.wpm/max*140);}).join(' ')}/></svg><div className="chart-labels"><span>Older</span><span>Recent</span></div></div> : <div className="empty-state">Complete a typing test to see your speed history.</div>}</div><div className="panel"><div className="panel-heading"><h3>Practice rhythm</h3></div><div className="rhythm-number"><Flame size={20}/><strong>{streak}</strong><span>day streak</span></div><p className="muted">Come back regularly to build a steady practice habit.</p><div className="panel-heading weak-heading"><h3>Keys to revisit</h3></div>{weakKeys.length ? <div className="weak-keys">{weakKeys.map(k=><div key={k.key}><kbd>{k.key}</kbd><span>{k.accuracy}% accuracy</span></div>)}</div> : <p className="muted">Your key insights will appear after a few tests.</p>}</div></div><div className="history-panel panel"><div className="panel-heading"><h3>Recent tests</h3><button className="text-button" onClick={exportCsv} disabled={!history.length}><Download size={14}/> Export CSV</button></div>{history.length ? <div className="history-table"><div className="history-row history-head"><span>Date</span><span>WPM</span><span>Accuracy</span><span>Errors</span></div>{history.slice(0,12).map((x,i)=><div className="history-row" key={i}><span>{new Date(x.date).toLocaleString()}</span><strong>{x.wpm}</strong><span>{x.accuracy}%</span><span>{x.errors}</span></div>)}</div> : <div className="empty-state">No tests yet. Your first result will show up here.</div>}</div><div className="data-actions"><span>Your records are stored only on this device.</span><button className="text-button danger" onClick={onClear}><Trash2 size={14}/> Clear history</button></div></div>;
}
function Info({ title, text, link, linkLabel }) { return <div className="wrap page-pad info-page"><PageIntro eyebrow="TYPEFLOW" title={title} description={text}/>{link && <a href={link} className="button button-dark" target="_blank" rel="noreferrer">{linkLabel}<ArrowRight size={15}/></a>}<SupportSection/></div>; }
function SupportSection() { return <section className="support-section"><div><span className="eyebrow">INDEPENDENTLY MADE</span><h2>Enjoying the quiet?</h2><p>TypeFlow is free to use and free of ads. A coffee helps keep the project going.</p></div><a href="https://buymeacoffee.com/yogeshchavan" target="_blank" rel="noreferrer" className="button button-outline"><Coffee size={16}/> Buy me a coffee</a></section>; }

export default App;
