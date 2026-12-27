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

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatCategoryLabel(raw) {
  const cleaned = String(raw || 'Other').trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Other';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

const transactionValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title must be 100 characters or fewer'),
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
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isLength({ max: 60 })
    .withMessage('Category must be 60 characters or fewer'),
  body('date')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Date must be a valid ISO date'),
];

const objectIdValidation = [
  param('id')
    .custom((value) => mongoose.Types.ObjectId.isValid(value))
    .withMessage('Invalid transaction ID'),
];

// GET /api/transactions
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.type === 'income' || req.query.type === 'expense') {
      filter.type = req.query.type;
    }
    if (req.query.category) {
      const trimmed = String(req.query.category).trim();
      if (trimmed) {
        filter.category = new RegExp(^${escapeRegex(trimmed)}$, 'i');
      }
    }

    const items = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions/summary (MongoDB aggregation)
router.get('/summary', async (req, res) => {
  try {
    const [typeRows, categoryRows] = await Promise.all([
      Transaction.aggregate([
        {
          $group: {
            _id: { $toLower: { $trim: { input: '$type' } } },
            total: { $sum: { $toDouble: '$amount' } },
            count: { $sum: 1 },
          },
        },
      ]),
      Transaction.aggregate([
        { $match: { type: 'expense' } },
        {
          $group: {
            _id: { $toLower: { $trim: { input: { $ifNull: ['$category', 'Other'] } } } },
            rawCategory: { $first: '$category' },
            total: { $sum: { $toDouble: '$amount' } },
          },
        },
        { $sort: { total: -1 } },
      ]),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;

    for (const row of typeRows) {
      if (row._id === 'income') totalIncome = row.total;
      if (row._id === 'expense') totalExpenses = row.total;
    }

    const expensesByCategory = categoryRows.map((row) => ({
      category: formatCategoryLabel(row.rawCategory || row._id),
      total: row.total,
    }));

    res.json({
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      expensesByCategory,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/transactions
router.post(
  '/',
  [...transactionValidation, handleValidationErrors],
  async (req, res) => {
    try {
      const payload = {
        title: req.body.title,
        amount: req.body.amount,
        type: req.body.type,
        category: formatCategoryLabel(req.body.category),
        ...(req.body.date ? { date: new Date(req.body.date) } : {}),
      };

      const created = await Transaction.create(payload);
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// PUT /api/transactions/:id
router.put(
  '/:id',
  [...objectIdValidation, ...transactionValidation, handleValidationErrors],
  async (req, res) => {
    try {
      const payload = {
        title: req.body.title,
        amount: req.body.amount,
        type: req.body.type,
        category: formatCategoryLabel(req.body.category),
        ...(req.body.date ? { date: new Date(req.body.date) } : {}),
      };

      const updated = await Transaction.findByIdAndUpdate(
        req.params.id,
        payload,
        { new: true, runValidators: true }
      );

      if (!updated) {
        return res.status(404).json({ error: 'Transaction not found' });
      }

      res.json(updated);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// DELETE /api/transactions/:id
router.delete(
  '/:id',
  [...objectIdValidation, handleValidationErrors],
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