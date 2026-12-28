const orderService = require('../services/orderService');

function getOrders(req, res, next) {
  try {
    const { status, search, sortBy, order, page, limit } = req.query;
    const result = orderService.listOrders({
      status,
      search,
      sortBy,
      order,
      page,
      limit,
    });

    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

function createOrder(req, res, next) {
  try {
    const createdBy = req.user?.email || 'system';
    const order = orderService.createProductionOrder({
      ...req.validatedBody,
      createdBy,
    });

    return res.status(201).json({
      data: order,
      message: 'Production order created successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

function patchOrderStatus(req, res, next) {
  try {
    const updated = orderService.changeOrderStatus(
      req.validatedId,
      req.validatedStatus
    );

    return res.status(200).json({
      data: updated,
      message: `Order ${updated.orderCode} status updated to "${updated.status}".`,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getOrders,
  createOrder,
  patchOrderStatus,
};
