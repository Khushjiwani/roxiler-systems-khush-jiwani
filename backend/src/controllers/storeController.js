const { Store, Rating, User } = require('../models');
const { Op } = require('sequelize');

exports.getStores = async (req, res) => {
  try {
    const { name, address, sortBy = 'name', order = 'ASC' } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };

    const allowedSort = ['name', 'address', 'createdAt'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      include: [{ model: Rating, as: 'ratings', attributes: ['rating', 'user_id'] }],
      order: [[sortField, sortOrder]],
    });

    const userId = req.user?.id;
    const storesWithRating = stores.map((store) => {
      const s = store.toJSON();
      const ratings = s.ratings.map((r) => r.rating);
      s.averageRating =
        ratings.length > 0
          ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
          : null;
      s.ratingCount = ratings.length;
      s.userRating = userId
        ? (s.ratings.find((r) => r.user_id === userId)?.rating ?? null)
        : null;
      delete s.ratings;
      return s;
    });

    res.json({ stores: storesWithRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.submitRating = async (req, res) => {
  try {
    const { store_id, rating } = req.body;
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });

    const store = await Store.findByPk(store_id);
    if (!store) return res.status(404).json({ message: 'Store not found' });

    const [ratingRecord, created] = await Rating.findOrCreate({
      where: { user_id: req.user.id, store_id },
      defaults: { rating },
    });

    if (!created) {
      ratingRecord.rating = rating;
      await ratingRecord.save();
    }

    res.json({ message: created ? 'Rating submitted' : 'Rating updated', rating: ratingRecord });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
