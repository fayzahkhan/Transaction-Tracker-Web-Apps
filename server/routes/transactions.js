const express = require('express');
const mongoose = require('mongoose');
const { body, param, validationResult } = require('express-validator');
const router = express.Router();
const Transaction = require('../models/Transaction');

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array(),
    });
  }
  return next();
}

// GET /api/transactions
router.get('/', async (req, res) => {
  try {
    const items = await Transaction.find().sort({ date: -1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions/summary (MongoDB aggregation)
router.get('/summary', async (req, res) => {
  try {
    const rows = await Transaction.aggregate([
      {
        $group: {
          _id: '$type',
          total: { $sum: { $toDouble: '$amount' } },
          count: { $sum: 1 },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;

    for (const row of rows) {
      if (row._id === 'income') totalIncome = row.total;
      if (row._id === 'expense') totalExpenses = row.total;
    }

    res.json({
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/transactions
router.post(
  '/',
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ max: 120 })
      .withMessage('Title must be 120 characters or fewer'),
    body('amount')
      .notEmpty()
      .withMessage('Amount is required')
      .isFloat({ gt: 0 })
      .withMessage('Amount must be a number greater than 0')
      .toFloat(),
    body('type')
      .trim()
      .isIn(['income', 'expense'])
      .withMessage('Type must be either income or expense'),
    body('category')
      .optional({ checkFalsy: true })
      .trim()
      .isLength({ max: 60 })
      .withMessage('Category must be 60 characters or fewer'),
    body('date')
      .optional({ checkFalsy: true })
      .isISO8601()
      .withMessage('Date must be a valid ISO date'),
    handleValidationErrors,
  ],
  async (req, res) => {
    try {
      const payload = {
        title: req.body.title,
        amount: req.body.amount,
        type: req.body.type,
        category: req.body.category || 'General',
        ...(req.body.date ? { date: new Date(req.body.date) } : {}),
      };

      const created = await Transaction.create(payload);
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// DELETE /api/transactions/:id
router.delete(
  '/:id',
  [
    param('id')
      .custom((value) => mongoose.Types.ObjectId.isValid(value))
      .withMessage('Invalid transaction ID'),
    handleValidationErrors,
  ],
  async (req, res) => {
    try {
      const deleted = await Transaction.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ error: 'Not found' });
      res.json({ deleted: true, id: req.params.id });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

module.exports = router;