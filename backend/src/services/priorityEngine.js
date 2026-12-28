/**
 * SuDu AI Heuristic Priority Scoring Engine
 *
 * Computes an explainable 0-100 dispatch priority score for manufacturing orders
 * by combining:
 *   1. Lead-time urgency (exponential decay up to 65 pts so imminent/overdue runs surface first)
 *   2. Batch volume impact (logarithmic scale up to 30 pts so massive runs don't starve small urgent orders)
 *   3. Work-in-progress continuity (+5 pts to minimize shop-floor changeover thrashing)
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_URGENCY_POINTS = 65;
const MAX_VOLUME_POINTS = 30;
const WIP_CONTINUITY_BONUS = 5;
const REFERENCE_MAX_BATCH = 5000;
const URGENCY_DECAY_RATE = 0.14;

/**
 * Normalizes a date string (YYYY-MM-DD) or Date instance to UTC midnight
 * so day-delta calculations are deterministic across server timezones.
 */
function toUtcMidnightMs(input) {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [year, month, day] = input.split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  }
  const date = input instanceof Date ? input : new Date(input);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function classifyPriorityLevel(score, status) {
  if (status === 'Completed') return 'Completed';
  if (score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 35) return 'Normal';
  return 'Low';
}

function buildPriorityReason(daysUntilDue, quantity, status) {
  if (status === 'Completed') {
    return 'Order fulfilled — removed from active dispatch queue';
  }

  let timeLabel;
  if (daysUntilDue < 0) {
    const overdueDays = Math.abs(daysUntilDue);
    timeLabel = `Overdue by ${overdueDays}d`;
  } else if (daysUntilDue === 0) {
    timeLabel = 'Due today';
  } else if (daysUntilDue === 1) {
    timeLabel = 'Due tomorrow';
  } else {
    timeLabel = `${daysUntilDue}d lead time`;
  }

  let volumeLabel;
  if (quantity >= 1000) {
    volumeLabel = 'High-volume batch';
  } else if (quantity >= 250) {
    volumeLabel = 'Medium batch';
  } else {
    volumeLabel = 'Small batch';
  }

  return `${timeLabel} • ${volumeLabel}`;
}

/**
 * Calculates priority metadata for a production order.
 *
 * @param {Object} params
 * @param {number} params.quantity - Positive integer unit count
 * @param {string} params.dueDate - ISO date string (YYYY-MM-DD)
 * @param {string} [params.status='Pending'] - Order status
 * @param {Date|string} [params.referenceDate=new Date()] - Reference clock for deterministic testing
 * @returns {{ priorityScore: number, priorityLevel: string, priorityReason: string, daysUntilDue: number }}
 */
function calculateOrderPriority({
  quantity,
  dueDate,
  status = 'Pending',
  referenceDate = new Date(),
}) {
  const dueMs = toUtcMidnightMs(dueDate);
  const refMs = toUtcMidnightMs(referenceDate);
  const daysUntilDue = Math.round((dueMs - refMs) / MS_PER_DAY);

  if (status === 'Completed') {
    return {
      priorityScore: 0,
      priorityLevel: 'Completed',
      priorityReason: buildPriorityReason(daysUntilDue, quantity, status),
      daysUntilDue,
    };
  }

  const urgencyPoints =
    daysUntilDue <= 0
      ? MAX_URGENCY_POINTS
      : MAX_URGENCY_POINTS * Math.exp(-URGENCY_DECAY_RATE * daysUntilDue);

  const safeQuantity = Math.max(1, Number(quantity) || 1);
  const volumeRatio = Math.log10(safeQuantity) / Math.log10(REFERENCE_MAX_BATCH);
  const volumePoints = Math.min(MAX_VOLUME_POINTS, Math.max(0, volumeRatio * MAX_VOLUME_POINTS));

  const wipBonus = status === 'In Progress' ? WIP_CONTINUITY_BONUS : 0;

  const rawScore = urgencyPoints + volumePoints + wipBonus;
  const priorityScore = Math.min(100, Math.max(1, Math.round(rawScore)));
  const priorityLevel = classifyPriorityLevel(priorityScore, status);
  const priorityReason = buildPriorityReason(daysUntilDue, safeQuantity, status);

  return {
    priorityScore,
    priorityLevel,
    priorityReason,
    daysUntilDue,
  };
}

module.exports = {
  calculateOrderPriority,
  classifyPriorityLevel,
  toUtcMidnightMs,
};
