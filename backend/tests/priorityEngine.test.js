const { calculateOrderPriority } = require('../src/services/priorityEngine');

describe('AI Priority Scoring Engine (priorityEngine)', () => {
  const fixedRefDate = '2026-12-28';

  test('assigns Critical priority to urgent high-volume orders', () => {
    const result = calculateOrderPriority({
      quantity: 1500,
      dueDate: '2026-12-29',
      status: 'Pending',
      referenceDate: fixedRefDate,
    });

    expect(result.priorityScore).toBeGreaterThanOrEqual(80);
    expect(result.priorityLevel).toBe('Critical');
    expect(result.daysUntilDue).toBe(1);
    expect(result.priorityReason).toContain('Due tomorrow');
  });

  test('ranks imminent small orders higher than distant massive batches', () => {
    const urgentSmallOrder = calculateOrderPriority({
      quantity: 50,
      dueDate: '2026-12-28',
      status: 'Pending',
      referenceDate: fixedRefDate,
    });

    const distantLargeOrder = calculateOrderPriority({
      quantity: 5000,
      dueDate: '2027-01-25',
      status: 'Pending',
      referenceDate: fixedRefDate,
    });

    expect(urgentSmallOrder.priorityScore).toBeGreaterThan(
      distantLargeOrder.priorityScore
    );
  });

  test('applies WIP continuity bonus for In Progress orders over identical Pending orders', () => {
    const pending = calculateOrderPriority({
      quantity: 300,
      dueDate: '2027-01-02',
      status: 'Pending',
      referenceDate: fixedRefDate,
    });

    const inProgress = calculateOrderPriority({
      quantity: 300,
      dueDate: '2027-01-02',
      status: 'In Progress',
      referenceDate: fixedRefDate,
    });

    expect(inProgress.priorityScore - pending.priorityScore).toBe(5);
  });

  test('sets priorityScore to 0 and level to Completed when order is fulfilled', () => {
    const completed = calculateOrderPriority({
      quantity: 2000,
      dueDate: '2026-12-28',
      status: 'Completed',
      referenceDate: fixedRefDate,
    });

    expect(completed.priorityScore).toBe(0);
    expect(completed.priorityLevel).toBe('Completed');
  });
});
