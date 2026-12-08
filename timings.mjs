/** Summarize whole-second build measurements. Missing readings are null. */
export function summarizeDurations(seconds) {
  const measured = seconds.filter(Boolean);
  const total = measured.reduce((sum, value) => sum + value, 0);

  return {
    count: measured.length,
    average: measured.length ? total / measured.length : null,
  };
}
