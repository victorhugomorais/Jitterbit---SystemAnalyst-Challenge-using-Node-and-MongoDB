const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrderById,
  getAllOrders,
  updateOrderById,
  deleteOrderById,
} = require('../controllers/orderController');

router.post('/', createOrder);
router.get('/list', getAllOrders);
router.get('/:orderId', getOrderById);
router.put('/:orderId', updateOrderById);
router.delete('/:orderId', deleteOrderById);

module.exports = router;
