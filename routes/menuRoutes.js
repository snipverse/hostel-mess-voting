const express = require('express');
const MenuItem = require('../models/MenuItem');
const Vote = require('../models/Vote');

const router = express.Router();

const todayStr = () => new Date().toISOString().slice(0, 10);

// Add menu item
router.post('/add', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const item = await MenuItem.create({ name });
    res.status(201).json(item);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Menu item already exists' });
    res.status(500).json({ error: 'Server error' });
  }
});

// List menu items
router.get('/items', async (req, res) => {
  const items = await MenuItem.find({ active: true }).sort({ name: 1 });
  res.json(items);
});

// Cast vote
router.post('/vote', async (req, res) => {
  try {
    const { studentId, menuItemId } = req.body;
    if (!studentId || !menuItemId) return res.status(400).json({ error: 'studentId and menuItemId required' });
    const menu = await MenuItem.findOne({ _id: menuItemId, active: true });
    if (!menu) return res.status(400).json({ error: 'Menu item not found or inactive' });

    const date = todayStr();

    await Vote.findOneAndUpdate(
      { studentId, date },
      { studentId, menuItemId, date },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ message: 'Vote recorded for today' });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'You already voted today' });
    res.status(500).json({ error: 'Server error' });
  }
});

// Top menu items
router.get('/top', async (req, res) => {
  try {
    const limit = Math.max(parseInt(req.query.limit) || 3, 1);

    const agg = await Vote.aggregate([
      { $group: { _id: '$menuItemId', votes: { $sum: 1 } } },
      { $sort: { votes: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'menuitems',
          localField: '_id',
          foreignField: '_id',
          as: 'menuItem'
        }
      },
      { $unwind: '$menuItem' },
      { $project: { _id: 0, name: '$menuItem.name', votes: 1 } }
    ]);

    res.json(agg);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
