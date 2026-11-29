const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');

const router = express.Router();

// Validation rules using express-validator
const validateTransaction = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a number greater than 0'),
  body('type')
    .isIn(['income', 'expense'])
    .withMessage('Type must be income or expense'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Date must be valid'),
];

// GET /api/transactions (supports ?type=... and ?category=... filters)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.category) filter.category = req.query.category;

    const transactions = await Transaction.find(filter).sort({
      date: -1,
      createdAt: -1,
    });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// GET /api/transactions/summary (MongoDB aggregation for totals & chart data)
router.get('/summary', async (req, res) => {
  try {
    const totals = await Transaction.aggregate([
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    for (const item of totals) {
      if (item._id === 'income') totalIncome = item.total;
      if (item._id === 'expense') totalExpenses = item.total;
    }

    const expensesByCategory = await Transaction.aggregate([
      { $match: { type: 'expense' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);

    res.json({
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      expensesByCategory: expensesByCategory.map((c) => ({
        category: c._id,
        total: c.total,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate summary' });
  }
});

// POST /api/transactions (create a new transaction)
router.post('/', validateTransaction, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { title, amount, type, category, date } = req.body;
    const transaction = await Transaction.create({
      title,
      amount: Number(amount),
      type,
      category,
      date: date || Date.now(),
    });
    res.status(201).json(transaction);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create transaction' });
  }
});

// DELETE /api/transactions/:id (delete a transaction)
router.delete('/:id', async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: 'Invalid transaction ID' });
  }

  try {
    const deleted = await Transaction.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json({ message: 'Transaction deleted', id: deleted._id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

module.exports = router;