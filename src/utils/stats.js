export function calculateStats({ typed, target, elapsedSeconds }) {
  const input = [...typed];
  const expected = [...target];
  let correct = 0;
  let errors = 0;
  input.forEach((char, index) => {
    if (char === expected[index]) correct += 1;
    else errors += 1;
  });
  const minutes = Math.max(elapsedSeconds, 1) / 60;
  const rawWpm = Math.round((input.length / 5) / minutes);
  const wpm = Math.round((correct / 5) / minutes);
  const accuracy = input.length ? Math.round((correct / input.length) * 1000) / 10 : 100;
  return { wpm, rawWpm, accuracy, errors, correct, typed: input.length };
}

export function getWeakKeys(history) {
  const totals = {};
  history.forEach(test => Object.entries(test.keyErrors || {}).forEach(([key, count]) => {
    const item = totals[key] || { errors: 0, attempts: 0 };
    item.errors += count;
    item.attempts += (test.keyAttempts?.[key] || count);
    totals[key] = item;
  }));
  return Object.entries(totals)
    .map(([key, value]) => ({ key, errors: value.errors, accuracy: Math.max(0, Math.round((1 - value.errors / Math.max(value.attempts, 1)) * 100)) }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 8);
}
