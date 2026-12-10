import React from 'react';
import { Activity, Target, Clock3, Trophy } from 'lucide-react';

export default function StatsCards({ history, bestWpm }) {
  const average = history.length ? Math.round(history.reduce((sum, item) => sum + item.wpm, 0) / history.length) : 0;
  const accuracy = history.length ? (history.reduce((sum, item) => sum + item.accuracy, 0) / history.length).toFixed(1) : '—';
  const minutes = Math.round(history.reduce((sum, item) => sum + (item.duration || 0), 0) / 60);
  const cards = [
    { label: 'Personal best', value: bestWpm || 0, suffix: 'WPM', icon: Trophy },
    { label: 'Average speed', value: average, suffix: 'WPM', icon: Activity },
    { label: 'Average accuracy', value: accuracy, suffix: '%', icon: Target },
    { label: 'Practice time', value: minutes, suffix: 'min', icon: Clock3 }
  ];
  return <div className="stats-cards">{cards.map(({ label, value, suffix, icon: Icon }) => <div className="stat-card" key={label}><div className="stat-card-top"><span>{label}</span><Icon size={16}/></div><strong>{value}<small>{suffix}</small></strong></div>)}</div>;
}
