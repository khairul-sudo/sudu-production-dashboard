import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import CreateOrderForm from '../src/components/CreateOrderForm.vue';

describe('CreateOrderForm.vue', () => {
  it('displays accessible validation alerts and blocks submission when inputs are invalid', async () => {
    const wrapper = mount(CreateOrderForm);

    await wrapper.find('#order-product-name').setValue('');
    await wrapper.find('#order-quantity').setValue('-5');
    await wrapper.find('form').trigger('submit.prevent');

    expect(wrapper.emitted('create-order')).toBeFalsy();
    const alerts = wrapper.findAll('[role="alert"]');
    expect(alerts.length).toBeGreaterThanOrEqual(2);
    expect(wrapper.find('#order-product-name').attributes('aria-invalid')).toBe(
      'true'
    );
  });

  it('renders live AI priority preview and emits normalized order payload on valid submit', async () => {
    const wrapper = mount(CreateOrderForm);

    await wrapper.find('#order-product-name').setValue('  Robotic Arm Joint  ');
    await wrapper.find('#order-quantity').setValue('450');
    await wrapper.find('#order-due-date').setValue('2027-01-04');

    expect(wrapper.find('[data-testid="ai-priority-preview"]').exists()).toBe(
      true
    );

    await wrapper.find('form').trigger('submit.prevent');

    expect(wrapper.emitted('create-order')).toBeTruthy();
    expect(wrapper.emitted('create-order')[0][0]).toEqual({
      productName: 'Robotic Arm Joint',
      quantity: 450,
      dueDate: '2027-01-04',
    });
  });
});
