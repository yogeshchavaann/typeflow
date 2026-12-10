import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Keyboard, Sun, Moon, Coffee, Github } from 'lucide-react';

export function Layout({ children, theme, onToggleTheme }) {
  return <div className="site">
    <header className="header wrap">
      <Link to="/" className="brand"><span className="brand-mark"><Keyboard size={18}/></span><span>typeflow<span className="brand-dot">.</span></span></Link>
      <nav className="nav">
        <NavLink to="/practice">Practice</NavLink><NavLink to="/endless">Endless</NavLink><NavLink to="/lessons">Lessons</NavLink><NavLink to="/statistics">Statistics</NavLink><NavLink to="/about">About</NavLink>
      </nav>
      <button className="theme-toggle" onClick={onToggleTheme} aria-label="Toggle colour theme">{theme === 'light' ? <Moon size={17}/> : <Sun size={17}/>}</button>
    </header>
    <main>{children}</main>
    <footer className="footer wrap">
      <div className="footer-brand"><Link to="/" className="brand"><span className="brand-mark"><Keyboard size={17}/></span><span>typeflow<span className="brand-dot">.</span></span></Link><p>Find your flow. One keystroke at a time.</p></div>
      <div className="footer-links"><Link to="/typing-speed-test">Typing guide</Link><Link to="/about">About</Link><Link to="/privacy">Privacy</Link><Link to="/contact">Contact</Link><a href="https://github.com/yogeshchavaann/typeflow" target="_blank" rel="noreferrer"><Github size={14}/> Source</a></div>
      <a className="coffee-link" href="https://buymeacoffee.com/yogeshchavan" target="_blank" rel="noreferrer"><Coffee size={16}/> Buy me a coffee</a>
      <div className="copyright">© {new Date().getFullYear()} TypeFlow. Free practice, no distractions.</div>
    </footer>
  </div>;
}
