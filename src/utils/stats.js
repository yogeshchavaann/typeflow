export function calculateStats({ typed, target, elapsedSeconds }) {
  const input = [...typed];
  const expected = [...target];
  let correct = 0;
  let errors = 0;
  const keyErrors = {};
  const keyAttempts = {};
  input.forEach((char, index) => {
    const expectedChar = expected[index];
    if (char === expectedChar) correct += 1;
    else errors += 1;
    if (expectedChar && /[a-z]/i.test(expectedChar)) {
      const key = expectedChar.toLowerCase();
      keyAttempts[key] = (keyAttempts[key] || 0) + 1;
      if (char !== expectedChar) keyErrors[key] = (keyErrors[key] || 0) + 1;
    }
  });
  const minutes = Math.max(elapsedSeconds, 1) / 60;
  const rawWpm = Math.round((input.length / 5) / minutes);
  const wpm = Math.round((correct / 5) / minutes);
  const accuracy = input.length ? Math.round((correct / input.length) * 1000) / 10 : 100;
  return { wpm, rawWpm, accuracy, errors, correct, typed: input.length, keyErrors, keyAttempts };
}

export function getWeakKeys(history) {
  const totals = {};
  history.forEach(test => Object.entries(test.keyAttempts || {}).forEach(([key, attempts]) => {
    const item = totals[key] || { errors: 0, attempts: 0 };
    item.errors += test.keyErrors?.[key] || 0;
    item.attempts += attempts;
    totals[key] = item;
  }));
  return Object.entries(totals)
    .map(([key, value]) => ({ key, errors: value.errors, attempts: value.attempts, accuracy: Math.max(0, Math.round((1 - value.errors / Math.max(value.attempts, 1)) * 100)) }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 8);
}

export function getKeyboardStats(history) {
  const totals = {};
  history.forEach(test => Object.entries(test.keyAttempts || {}).forEach(([key, attempts]) => {
    const item = totals[key] || { errors: 0, attempts: 0 };
    item.errors += test.keyErrors?.[key] || 0;
    item.attempts += attempts;
    totals[key] = item;
  }));
  return totals;
}
