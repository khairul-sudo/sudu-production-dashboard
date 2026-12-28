const orderRepository = require('../repositories/orderRepository');
const { calculateOrderPriority } = require('./priorityEngine');
const { AppError } = require('../middleware/errorHandler');

function listOrders(queryOptions = {}) {
  return orderRepository.findAllOrders(queryOptions);
}

function createProductionOrder({
  productName,
  quantity,
  dueDate,
  status = 'Pending',
  createdBy = 'system',
}) {
  const { priorityScore, priorityLevel } = calculateOrderPriority({
    quantity,
    dueDate,
    status,
  });

  return orderRepository.createOrder({
    productName,
    quantity,
    dueDate,
    status,
    priorityScore,
    priorityLevel,
    createdBy,
  });
}

function changeOrderStatus(id, newStatus) {
  const existing = orderRepository.findOrderById(id);
  if (!existing) {
    throw new AppError(`Production order with ID ${id} was not found.`, 404);
  }

  const { priorityScore, priorityLevel } = calculateOrderPriority({
    quantity: existing.quantity,
    dueDate: existing.dueDate,
    status: newStatus,
  });

  return orderRepository.updateOrderStatus({
    id,
    status: newStatus,
    priorityScore,
    priorityLevel,
  });
}

module.exports = {
  listOrders,
  createProductionOrder,
  changeOrderStatus,
};
