const Order = require('../models/order');
const { mapInputToOrder } = require('../utils/mapper');
const Joi = require('joi');

const orderSchema = Joi.object({
  numeroPedido: Joi.string().required(),
  valorTotal: Joi.number().required(),
  dataCriacao: Joi.string().isoDate().optional(),
  items: Joi.array()
    .items(
      Joi.object({
        idItem: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
        quantidadeItem: Joi.number().required(),
        valorItem: Joi.number().required(),
      }),
    )
    .min(1)
    .required(),
});

async function createOrder(req, res, next) {
  try {
    // valida o payload recebido
    const { error } = orderSchema.validate(req.body);
    if (error) {
      return res
        .status(400)
        .json({ error: error.details.map((d) => d.message).join(', ') });
    }

    // transforma/mapeia para o formato do DB
    const mapped = mapInputToOrder(req.body);

    // checa unicidade
    const exists = await Order.findOne({ orderId: mapped.orderId }).lean();
    if (exists) {
      return res
        .status(409)
        .json({ error: 'Order with this numeroPedido already exists' });
    }

    // salva
    const order = new Order(mapped);
    await order.save();

    // retorna 201 com o recurso criado (mapeado e salvo)
    return res.status(201).json({
      message: 'Order created',
      order: {
        orderId: order.orderId,
        value: order.value,
        creationDate: order.creationDate.toISOString(),
        items: order.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          price: i.price,
        })),
      },
    });
  } catch (err) {
    // passa o erro para o handler global
    next(err);
  }
}

async function getOrderById(req, res, next) {
  try {
    const { orderId } = req.params;
    if (!orderId) return res.status(400).json({ error: 'orderId is required' });

    const order = await Order.findOne({ orderId }).lean();
    if (!order) return res.status(404).json({ error: 'Order not found' });

    return res.status(200).json({
      orderId: order.orderId,
      value: order.value,
      creationDate: order.creationDate
        ? order.creationDate.toISOString()
        : null,
      items: (order.items || []).map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        price: i.price,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// List all orders (optional) - supports simple pagination via ?limit=&skip=
async function getAllOrders(req, res, next) {
  try {
    const limit = parseInt(req.query.limit, 10) || 100;
    const skip = parseInt(req.query.skip, 10) || 0;
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return res.status(200).json(
      orders.map((order) => ({
        orderId: order.orderId,
        value: order.value,
        creationDate: order.creationDate
          ? order.creationDate.toISOString()
          : null,
        items: (order.items || []).map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          price: i.price,
        })),
      })),
    );
  } catch (err) {
    next(err);
  }
}

// Update order by orderId (optional)
const updateSchema = Joi.object({
  numeroPedido: Joi.string().optional(),
  valorTotal: Joi.number().optional(),
  dataCriacao: Joi.string().isoDate().optional(),
  items: Joi.array()
    .items(
      Joi.object({
        idItem: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
        quantidadeItem: Joi.number().required(),
        valorItem: Joi.number().required(),
      }),
    )
    .min(1)
    .optional(),
}).min(1);

async function updateOrderById(req, res, next) {
  try {
    const { orderId } = req.params;
    if (!orderId) return res.status(400).json({ error: 'orderId is required' });

    const { error } = updateSchema.validate(req.body);
    if (error)
      return res
        .status(400)
        .json({ error: error.details.map((d) => d.message).join(', ') });

    // map input to order format (only present fields will be used)
    const mapped = mapInputToOrder(req.body);

    // Remove undefined fields and avoid changing orderId unless provided
    const update = {};
    if (req.body.numeroPedido) update.orderId = mapped.orderId;
    if (req.body.valorTotal !== undefined) update.value = mapped.value;
    if (req.body.dataCriacao) update.creationDate = mapped.creationDate;
    if (req.body.items) update.items = mapped.items;

    const updated = await Order.findOneAndUpdate(
      { orderId },
      { $set: update },
      { new: true },
    ).lean();
    if (!updated) return res.status(404).json({ error: 'Order not found' });

    return res.status(200).json({
      orderId: updated.orderId,
      value: updated.value,
      creationDate: updated.creationDate
        ? updated.creationDate.toISOString()
        : null,
      items: (updated.items || []).map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        price: i.price,
      })),
    });
  } catch (err) {
    next(err);
  }
}

// Delete order by orderId (optional)
async function deleteOrderById(req, res, next) {
  try {
    const { orderId } = req.params;
    if (!orderId) return res.status(400).json({ error: 'orderId is required' });

    const deleted = await Order.findOneAndDelete({ orderId }).lean();
    if (!deleted) return res.status(404).json({ error: 'Order not found' });

    return res.status(200).json({ message: 'Order deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrder,
  getOrderById,
  getAllOrders,
  updateOrderById,
  deleteOrderById,
};
