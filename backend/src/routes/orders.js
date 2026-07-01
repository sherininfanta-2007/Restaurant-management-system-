const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Table = require('../models/Table');
const MenuItem = require('../models/MenuItem');
const { protect, authorize } = require('../middleware/auth');

// Helper to calculate order totals
const calculateTotals = (items, discountPercent = 0) => {
  const subtotal = items.reduce((acc, item) => acc + item.priceAtOrder * item.quantity, 0);
  const discountAmount = Number((subtotal * (discountPercent / 100)).toFixed(2));
  const taxableAmount = subtotal - discountAmount;
  // Apply GST of 5%
  const taxAmount = Number((taxableAmount * 0.05).toFixed(2));
  const totalAmount = Number((taxableAmount + taxAmount).toFixed(2));

  return { subtotal, discountAmount, taxAmount, totalAmount };
};

// @desc    Create a new order (Staff or Customer via QR code)
// @route   POST /api/orders
// @access  Public (so customers can order)
router.post('/', async (req, res) => {
  const { tableId, items, orderSource, customerName } = req.body;

  try {
    if (!tableId || !items || items.length === 0) {
      return res.status(400).json({ message: 'Table ID and items are required' });
    }

    // Check table
    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Process items and get real prices from DB
    const processedItems = [];
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem) {
        return res.status(404).json({ message: `Menu item with ID ${item.menuItem} not found` });
      }
      if (!menuItem.isAvailable) {
        return res.status(400).json({ message: `Menu item ${menuItem.name} is currently unavailable` });
      }

      processedItems.push({
        menuItem: menuItem._id,
        quantity: item.quantity,
        notes: item.notes || '',
        priceAtOrder: menuItem.price,
      });
    }

    // Calculate initial totals (discount 0 initially)
    const { subtotal, discountAmount, taxAmount, totalAmount } = calculateTotals(processedItems, 0);

    // Determine createdBy from token if available (staff placing order)
    let createdBy = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        createdBy = decoded.id;
      } catch (err) {
        // Continue without setting staff user
      }
    }

    const order = new Order({
      table: tableId,
      items: processedItems,
      status: 'pending',
      subtotal,
      discountPercent: 0,
      discountAmount,
      taxAmount,
      totalAmount,
      createdBy,
      orderSource: orderSource || 'staff',
    });

    const savedOrder = await order.save();

    // Update Table status to occupied and link order
    table.status = 'occupied';
    table.currentOrder = savedOrder._id;
    await table.save();

    const populatedOrder = await Order.findById(savedOrder._id)
      .populate('table')
      .populate('items.menuItem');

    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private (Admin, Staff, Kitchen)
router.get('/', protect, authorize('admin', 'staff', 'kitchen'), async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    
    const orders = await Order.find(filter)
      .populate('table')
      .populate('items.menuItem')
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get kitchen-specific active orders (pending and preparing)
// @route   GET /api/orders/kitchen
// @access  Private (Admin, Staff, Kitchen)
router.get('/kitchen', protect, authorize('admin', 'staff', 'kitchen'), async (req, res) => {
  try {
    const orders = await Order.find({ status: { $in: ['pending', 'preparing'] } })
      .populate('table')
      .populate('items.menuItem')
      .sort({ createdAt: 1 }); // Oldest first for queue priority

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get a specific order by ID
// @route   GET /api/orders/:id
// @access  Public (to let QR customer see their order bill/status)
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('table')
      .populate('items.menuItem');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update order status (Pending -> Preparing -> Served -> Paid)
// @route   PUT /api/orders/:id/status
// @access  Private (Admin, Staff, Kitchen)
router.put('/:id/status', protect, authorize('admin', 'staff', 'kitchen'), async (req, res) => {
  const { status } = req.body;

  if (!['pending', 'preparing', 'served', 'paid'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    
    // If transitioning to paid
    if (status === 'paid') {
      order.invoiceGenerated = true;
      
      // Release the table
      const table = await Table.findById(order.table);
      if (table) {
        table.status = 'available';
        table.currentOrder = null;
        await table.save();
      }
    }

    const updatedOrder = await order.save();
    
    const populatedOrder = await Order.findById(updatedOrder._id)
      .populate('table')
      .populate('items.menuItem');

    res.json(populatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Calculate and generate final bill/invoice (GST, apply discount)
// @route   PUT /api/orders/:id/bill
// @access  Private (Admin, Staff)
router.put('/:id/bill', protect, authorize('admin', 'staff'), async (req, res) => {
  const { discountPercent } = req.body;

  try {
    const order = await Order.findById(req.params.id).populate('items.menuItem');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const dPct = discountPercent !== undefined ? Number(discountPercent) : order.discountPercent;
    
    // Calculate new amounts
    const { subtotal, discountAmount, taxAmount, totalAmount } = calculateTotals(order.items, dPct);

    order.discountPercent = dPct;
    order.discountAmount = discountAmount;
    order.taxAmount = taxAmount;
    order.totalAmount = totalAmount;
    order.subtotal = subtotal;

    const updatedOrder = await order.save();
    
    const populatedOrder = await Order.findById(updatedOrder._id)
      .populate('table')
      .populate('items.menuItem');

    res.json(populatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
