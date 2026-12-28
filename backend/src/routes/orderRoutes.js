const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticateToken } = require('../middleware/auth');
const {
  validateCreateOrder,
  validateUpdateOrderStatus,
} = require('../middleware/validate');

const router = express.Router();

// Protect production order endpoints via JWT bearer authentication
router.use(authenticateToken);

router.get('/', orderController.getOrders);
router.post('/', validateCreateOrder, orderController.createOrder);
router.patch('/:id', validateUpdateOrderStatus, orderController.patchOrderStatus);

module.exports = router;
