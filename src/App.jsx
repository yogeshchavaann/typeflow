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
      <Route path="/typing-speed-test" element={<TypingGuide/>}/>
      <Route path="/endless" element={<EndlessPractice onComplete={onComplete}/>}/>
      <Route path="/lessons" element={<Lessons onComplete={onComplete}/>}/>
      <Route path="/paragraphs" element={<Paragraphs onComplete={onComplete}/>}/>
      <Route path="/challenges" element={<Challenge onComplete={onComplete}/>}/>
      <Route path="/statistics" element={<Statistics history={history} bestWpm={data.bestWpm} streak={streak} weakKeys={weakKeys} onClear={() => { if (confirm('Delete all local TypeFlow history?')) setData(d => ({ ...d, history: [], bestWpm: 0 })); }} />}/>
      <Route path="/about" element={<Info title="A quieter place to get faster" text="TypeFlow is a free, distraction-free typing practice space. It is built around a simple idea: useful practice should be immediate, thoughtful and accessible. No accounts, no ads and no unnecessary noise."/>}/>
      <Route path="/privacy" element={<Info title="Privacy, by default" text="TypeFlow does not require an account and does not send typing content or test history to a server. Practice history and preferences are stored locally in this browser using localStorage. Clearing your browser's site data will remove that history. Your data does not sync between devices. The website does not include advertising or third-party analytics."/>}/>
      <Route path="/contact" element={<Info title="Get in touch" text="Questions, ideas or feedback? Send an email. I’d be happy to hear from you." link="mailto:chavanyogeshwork@gmail.com" linkLabel="Email Yogesh"/>}/>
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

const guideFaqs = [
  { q: 'What is a good typing speed?', a: 'There is no single ideal speed for everyone. A useful goal is to improve your own words per minute while keeping accuracy high. Start by recording a baseline, then compare results after regular practice.' },
  { q: 'How is words per minute (WPM) calculated?', a: 'TypeFlow uses the common five-character word convention. It divides correctly typed characters by five, then divides by elapsed minutes. Raw WPM uses all typed characters, while the displayed WPM rewards correct characters.' },
  { q: 'Should I focus on speed or accuracy first?', a: 'Build accuracy first. Slowing down enough to make fewer mistakes helps develop reliable movement. Increase pace gradually once you can type a passage comfortably and consistently.' },
  { q: 'How long should I practise typing each day?', a: 'A short, focused session is a practical starting point. Try 10 to 15 minutes, take breaks when your hands feel tired, and practise regularly rather than forcing a long session.' },
  { q: 'Do I need an account to use TypeFlow?', a: 'No. TypeFlow works without sign-up. Your practice history and preferences are stored locally in your browser, so they do not automatically sync between devices.' }
];

function TypingGuide() {
  useEffect(() => {
    const title = 'Free Typing Speed Test & Practice Guide | TypeFlow';
    const description = 'Learn how typing speed and accuracy are measured, practise touch typing, build finger control and follow a simple daily routine with TypeFlow.';
    document.title = title;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta); }
    const oldDescription = meta.content;
    meta.content = description;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    const oldCanonical = canonical.href;
    canonical.href = 'https://typeflowtyping.pages.dev/typing-speed-test';
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.id = 'typeflow-guide-schema';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Typing Speed Test: A Practical Guide to WPM, Accuracy and Better Practice',
      description,
      mainEntityOfPage: 'https://typeflowtyping.pages.dev/typing-speed-test',
      author: { '@type': 'Organization', name: 'TypeFlow' },
      publisher: { '@type': 'Organization', name: 'TypeFlow' }
    });
    document.getElementById('typeflow-guide-schema')?.remove();
    document.head.appendChild(schema);
    return () => {
      document.title = 'TypeFlow — Free Typing Practice & Speed Tests';
      meta.content = oldDescription || 'Practise typing for free with TypeFlow. Take typing speed tests, build accuracy with focused lessons, practise endlessly and track your WPM progress. No sign-up required.';
      canonical.href = oldCanonical || 'https://typeflowtyping.pages.dev/';
      schema.remove();
    };
  }, []);

  return <article className="wrap page-pad guide-page">
    <PageIntro eyebrow="TYPEFLOW GUIDE" title="A practical guide to better typing." description="Understand your typing speed, build accuracy and develop a practice routine that makes steady improvement possible."/>
    <div className="guide-actions"><Link to="/practice" className="button button-dark">Take a free typing test <ArrowRight size={15}/></Link><Link to="/lessons" className="text-button">Start key-by-key lessons <ArrowRight size={14}/></Link></div>
    <div className="guide-body">
      <section><span className="eyebrow">01 · THE BASICS</span><h2>What does typing speed mean?</h2><p>Typing speed is usually measured in words per minute, or WPM. It gives you a quick way to describe how quickly you can enter text, but speed alone does not tell the whole story. A fast result with frequent mistakes may be less useful than a slightly slower result that is accurate and consistent.</p><p>That is why it helps to track both WPM and accuracy. Use the numbers as feedback about your practice, not as a judgement of your ability.</p></section>
      <section><span className="eyebrow">02 · HOW THE SCORE WORKS</span><h2>How is WPM calculated?</h2><p>Typing tests commonly treat five characters, including spaces, as one standard word. This makes scores more comparable even when a passage contains words of different lengths.</p><div className="guide-formula"><strong>WPM = (correct characters ÷ 5) ÷ elapsed minutes</strong><span>TypeFlow's WPM calculation uses correctly typed characters. Raw WPM counts all typed characters before accounting for mistakes.</span></div><p>Accuracy is the percentage of the characters you typed that match the passage. For example, if 95 out of 100 typed characters are correct, your accuracy is 95%. A useful practice goal is to improve consistency before trying to maximise speed.</p></section>
      <section><span className="eyebrow">03 · TECHNIQUE</span><h2>Build a reliable typing technique</h2><ul><li><strong>Learn the home row.</strong> Rest your left fingers on A, S, D and F, and your right fingers on J, K, L and the semicolon key. Let your index fingers find the small raised marks on F and J.</li><li><strong>Use the intended fingers.</strong> Reach to nearby keys and return to the home row instead of relying on one or two fingers.</li><li><strong>Keep your eyes on the text.</strong> Looking at the screen helps you build key-location memory over time. It is fine to slow down while learning.</li><li><strong>Relax your hands.</strong> Keep your wrists comfortable, shoulders loose and keystrokes light. Stop if you feel pain or persistent discomfort.</li><li><strong>Practise punctuation and capitals.</strong> Everyday writing includes more than lowercase letters, so include numbers, punctuation and Shift-key practice.</li></ul><p>TypeFlow's <Link to="/lessons">guided lessons</Link> introduce the keyboard in small groups, from the home row to numbers and punctuation.</p></section>
      <section><span className="eyebrow">04 · A SIMPLE ROUTINE</span><h2>A 10-minute daily typing routine</h2><ol><li><strong>Two minutes — warm up.</strong> Type a familiar, easy passage slowly and focus on relaxed movement.</li><li><strong>Three minutes — practise a weak area.</strong> Choose a key group or lesson that feels awkward. Prioritise clean keystrokes.</li><li><strong>Three minutes — type a passage.</strong> Use the <Link to="/practice">typing practice tests</Link> to work on rhythm, punctuation and accuracy.</li><li><strong>Two minutes — review.</strong> Check your WPM, accuracy and recurring errors. Decide what to focus on next time.</li></ol><p>Consistency matters more than a perfect session. If you have more time, use <Link to="/endless">Endless Practice</Link> for passage-by-passage practice without a countdown.</p></section>
      <section><span className="eyebrow">05 · MEASURE PROGRESS</span><h2>Use your results as feedback</h2><p>Compare results from similar test lengths and passages where possible. Look for patterns across several sessions instead of reacting to one unusually high or low score. If accuracy drops when you speed up, ease back and rebuild a steady rhythm.</p><p>Your <Link to="/statistics">TypeFlow statistics</Link> show saved test history and key-level patterns in this browser. Practice records are stored locally; they are not tied to an account and do not automatically move to another device.</p></section>
      <section className="guide-faq"><span className="eyebrow">COMMON QUESTIONS</span><h2>Typing practice FAQs</h2>{guideFaqs.map(item=><details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</section>
    </div>
    <section className="guide-cta"><div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Make a little progress today.</h2><p>Start with one short test. Keep your focus on accuracy, and let speed follow.</p></div><Link to="/practice" className="button button-dark">Start practising <ArrowRight size={15}/></Link></section>
  </article>;
}

function Feature({ to, icon, title, text }) { return <Link to={to} className="feature-card"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{text}</p><ArrowRight size={16} className="feature-arrow"/></Link>; }
function PageIntro({ eyebrow, title, description }) { return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>; }
function Practice({ onComplete }) {
  return <PassageLibrary
    onComplete={onComplete}
    eyebrow="PRACTICE LIBRARY"
    title="Choose your next passage."
    description="Explore 300 original passages. Search by topic or title, choose a difficulty, and practise at your own pace."
  />;
}

function Paragraphs({ onComplete }) {
  return <PassageLibrary
    onComplete={onComplete}
    eyebrow="PARAGRAPH LIBRARY"
    title="Words with a little substance."
    description="Browse 300 original passages across ten topics, from everyday science to psychology, history, economics and critical thinking."
  />;
}

function PassageLibrary({ onComplete, eyebrow, title, description }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [selectedId, setSelectedId] = useState(paragraphs[0]?.id || '');
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const categories = [...new Set(paragraphs.map(p => p.category).filter(Boolean))].sort();
  const filtered = paragraphs.filter(p => {
    const needle = query.trim().toLowerCase();
    const matchesQuery = !needle || [p.id, p.title, p.category, p.text].some(value => (value || '').toLowerCase().includes(needle));
    return matchesQuery && (!category || p.category === category) && (!level || p.level === level);
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const selected = filtered.find(p => p.id === selectedId) || filtered[0];

  return <div className="wrap page-pad passage-library">
    <PageIntro eyebrow={eyebrow} title={title} description={description}/>
    <section className="library-toolbar" aria-label="Filter passages">
      <input
        className="library-search"
        type="search"
        value={query}
        onChange={e => { setQuery(e.target.value); setPage(1); }}
        placeholder="Search titles, topics or passage IDs..."
        aria-label="Search passages"
      />
      <div className="library-filters">
        <select className="library-filter" value={level} onChange={e => { setLevel(e.target.value); setPage(1); }} aria-label="Filter by difficulty">
          <option value="">All difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Advanced">Advanced</option>
        </select>
        <select className="library-filter" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }} aria-label="Filter by topic">
          <option value="">All topics</option>
          {categories.map(item => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      <div className="library-count">
        <span>{filtered.length} {filtered.length === 1 ? 'passage' : 'passages'} found</span>
        <span>·</span>
        <span>{paragraphs.length} in the library</span>
      </div>
    </section>
    {filtered.length ? <>
      <div className="library-grid">
        {visible.map(p => <button
          type="button"
          key={p.id}
          className={'library-card' + (selected?.id === p.id ? ' active' : '')}
          onClick={() => setSelectedId(p.id)}
        >
          <span className="passage-level">{p.level} · {p.category}</span>
          <strong>{p.title}</strong>
          <p>{p.text.length > 155 ? p.text.slice(0, 155).trimEnd() + '…' : p.text}</p>
          <span className="library-card-meta">{p.id} <span>·</span> {p.wordCount} words</span>
        </button>)}
      </div>
      <div className="library-pagination">
        <button type="button" className="text-button" disabled={currentPage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>← Previous</button>
        <span>Page {currentPage} of {pageCount}</span>
        <button type="button" className="text-button" disabled={currentPage >= pageCount} onClick={() => setPage(p => Math.min(pageCount, p + 1))}>Next →</button>
      </div>
      {selected && <section className="library-selected">
        <div className="library-selected-heading">
          <div>
            <span className="eyebrow">{selected.id} · {selected.level} · {selected.category}</span>
            <h2>{selected.title}</h2>
          </div>
          <span>{selected.wordCount} words</span>
        </div>
        <TypingTest key={selected.id} initialText={selected.text} title="Passage practice" onComplete={onComplete}/>
      </section>}
    </> : <div className="empty-state library-empty">No passages match those filters. Try a different search or clear one of the filters.</div>}
  </div>;
}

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
