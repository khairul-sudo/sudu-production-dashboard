import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import OrderTable from '../src/components/OrderTable.vue';

const sampleOrders = [
  {
    id: 1,
    orderCode: 'PO-1001',
    productName: 'CNC Servo Actuator Housing',
    quantity: 1200,
    status: 'Pending',
    dueDate: '2027-01-02',
    priorityScore: 86,
    priorityLevel: 'Critical',
    priorityReason: 'Due tomorrow • High-volume batch',
  },
  {
    id: 2,
    orderCode: 'PO-1002',
    productName: 'Industrial PLC Gateway',
    quantity: 300,
    status: 'In Progress',
    dueDate: '2027-01-08',
    priorityScore: 62,
    priorityLevel: 'High',
    priorityReason: '7d lead time • Medium batch',
  },
];

describe('OrderTable.vue', () => {
  it('renders production orders with Order ID, Product Name, Quantity, Status, Due Date, and AI Priority', () => {
    const wrapper = mount(OrderTable, {
      props: { orders: sampleOrders },
    });

    const text = wrapper.text();
    expect(text).toContain('PO-1001');
    expect(text).toContain('CNC Servo Actuator Housing');
    expect(text).toContain('1,200');
    expect(text).toContain('Pending');
    expect(text).toContain('2027-01-02');
    expect(text).toContain('86/100');
    expect(text).toContain('Critical');
  });

  it('emits update-status with next workflow state when status button is clicked', async () => {
    const wrapper = mount(OrderTable, {
      props: { orders: sampleOrders },
    });

    const pendingBtn = wrapper.get('[data-testid="toggle-status-btn-1"]');
    expect(pendingBtn.attributes('aria-label')).toContain(
      'from Pending to In Progress'
    );

    await pendingBtn.trigger('click');

    expect(wrapper.emitted('update-status')).toBeTruthy();
    expect(wrapper.emitted('update-status')[0]).toEqual([1, 'In Progress']);
  });

  it('displays an empty state message when no orders are present', () => {
    const wrapper = mount(OrderTable, {
      props: { orders: [] },
    });

    expect(wrapper.text()).toContain(
      'No production orders match your current filter.'
    );
  });
});
