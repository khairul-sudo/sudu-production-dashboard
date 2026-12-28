const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function estimateClientPriority({ quantity, dueDate }) {
  const qty = Number(quantity);
  if (!qty || qty <= 0 || !dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return null;
  }

  const [y, m, d] = dueDate.split('-').map(Number);
  const dueUtc = Date.UTC(y, m - 1, d);
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );

  const daysUntilDue = Math.round((dueUtc - todayUtc) / MS_PER_DAY);
  const urgency =
    daysUntilDue <= 0 ? 65 : 65 * Math.exp(-0.14 * daysUntilDue);
  const volume = Math.min(30, (Math.log10(Math.max(1, qty)) / Math.log10(5000)) * 30);

  const score = Math.min(100, Math.max(1, Math.round(urgency + volume)));
  let level = 'Low';
  if (score >= 80) level = 'Critical';
  else if (score >= 60) level = 'High';
  else if (score >= 35) level = 'Normal';

  const leadText =
    daysUntilDue < 0
      ? `Overdue by ${Math.abs(daysUntilDue)}d`
      : daysUntilDue === 0
      ? 'Due today'
      : daysUntilDue === 1
      ? 'Due tomorrow'
      : `${daysUntilDue}d lead time`;

  return {
    score,
    level,
    reason: `${leadText} • ${qty.toLocaleString()} units`,
  };
}
