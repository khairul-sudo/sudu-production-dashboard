const { AppError } = require('./errorHandler');

const VALID_STATUSES = ['Pending', 'In Progress', 'Completed'];
const MAX_ORDER_QUANTITY = 1_000_000;

/**
 * Validates that a string is a strict YYYY-MM-DD calendar date
 * (rejects non-existent dates such as 2026-02-30).
 */
function isValidIsoCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function validateCreateOrder(req, _res, next) {
  const { productName, quantity, dueDate, status } = req.body || {};
  const errors = [];

  if (typeof productName !== 'string' || productName.trim().length < 2) {
    errors.push({
      field: 'productName',
      message: 'Product Name is required and must be at least 2 characters.',
    });
  } else if (productName.trim().length > 120) {
    errors.push({
      field: 'productName',
      message: 'Product Name must not exceed 120 characters.',
    });
  }

  const parsedQty =
    typeof quantity === 'string' && quantity.trim() !== ''
      ? Number(quantity)
      : quantity;

  if (
    typeof parsedQty !== 'number' ||
    !Number.isInteger(parsedQty) ||
    parsedQty <= 0
  ) {
    errors.push({
      field: 'quantity',
      message: 'Quantity must be a positive whole number greater than 0.',
    });
  } else if (parsedQty > MAX_ORDER_QUANTITY) {
    errors.push({
      field: 'quantity',
      message: `Quantity cannot exceed ${MAX_ORDER_QUANTITY.toLocaleString()} units per single production order.`,
    });
  }

  if (!isValidIsoCalendarDate(dueDate)) {
    errors.push({
      field: 'dueDate',
      message: 'Due Date must be a valid calendar date in YYYY-MM-DD format.',
    });
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.push({
      field: 'status',
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  if (errors.length > 0) {
    return next(
      new AppError(errors[0].message, 400, { validationErrors: errors })
    );
  }

  req.validatedBody = {
    productName: productName.trim(),
    quantity: parsedQty,
    dueDate,
    status: status || 'Pending',
  };

  return next();
}

function validateUpdateOrderStatus(req, _res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(
      new AppError('Order ID parameter must be a positive integer.', 400, {
        validationErrors: [
          { field: 'id', message: 'Order ID must be a positive integer.' },
        ],
      })
    );
  }

  const { status } = req.body || {};
  if (!status || !VALID_STATUSES.includes(status)) {
    return next(
      new AppError(
        `Status is required and must be one of: ${VALID_STATUSES.join(', ')}.`,
        400,
        {
          validationErrors: [
            {
              field: 'status',
              message: `Allowed statuses: ${VALID_STATUSES.join(', ')}.`,
            },
          ],
        }
      )
    );
  }

  req.validatedId = id;
  req.validatedStatus = status;
  return next();
}

module.exports = {
  VALID_STATUSES,
  isValidIsoCalendarDate,
  validateCreateOrder,
  validateUpdateOrderStatus,
};
