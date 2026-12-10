const KEY = 'typeflow:v1';
const defaults = { history: [], theme: 'light', sound: false, bestWpm: 0 };
export function loadData() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return defaults; }
}
export function saveData(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* Storage may be unavailable. */ }
}
export function saveResult(result, current) {
  const history = [result, ...(current.history || [])].slice(0, 200);
  return { ...current, history, bestWpm: Math.max(current.bestWpm || 0, result.wpm || 0) };
}
