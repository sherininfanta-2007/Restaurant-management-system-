const express = require('express');
const router = express.Router();
const Table = require('../models/Table');
const { protect, authorize } = require('../middleware/auth');

// @desc    Get all tables
// @route   GET /api/tables
// @access  Public (so QR scan can verify table validity)
router.get('/', async (req, res) => {
  try {
    const tables = await Table.find({}).populate('currentOrder');
    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get a single table by table number
// @route   GET /api/tables/number/:number
// @access  Public (used by customer menu loaded via QR code)
router.get('/number/:number', async (req, res) => {
  try {
    const table = await Table.findOne({ tableNumber: req.params.number }).populate('currentOrder');
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }
    res.json(table);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new table
// @route   POST /api/tables
// @access  Private/Admin
router.post('/', protect, authorize('admin'), async (req, res) => {
  const { tableNumber, capacity } = req.body;

  try {
    const tableExists = await Table.findOne({ tableNumber });
    if (tableExists) {
      return res.status(400).json({ message: 'Table number already exists' });
    }

    const table = new Table({
      tableNumber,
      capacity,
      status: 'available',
    });

    const createdTable = await table.save();
    res.status(201).json(createdTable);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Update a table (e.g. status, capacity, currentOrder)
// @route   PUT /api/tables/:id
// @access  Private/Admin/Staff
router.put('/:id', protect, authorize('admin', 'staff'), async (req, res) => {
  const { status, capacity, currentOrder, tableNumber } = req.body;

  try {
    const table = await Table.findById(req.params.id);

    if (table) {
      table.status = status || table.status;
      table.capacity = capacity !== undefined ? capacity : table.capacity;
      table.tableNumber = tableNumber !== undefined ? tableNumber : table.tableNumber;
      
      // Handle setting currentOrder (or clearing it if null)
      if (currentOrder !== undefined) {
        table.currentOrder = currentOrder;
      }

      const updatedTable = await table.save();
      res.json(updatedTable);
    } else {
      res.status(404).json({ message: 'Table not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete a table
// @route   DELETE /api/tables/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);

    if (table) {
      await Table.findByIdAndDelete(req.params.id);
      res.json({ message: 'Table removed' });
    } else {
      res.status(404).json({ message: 'Table not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
