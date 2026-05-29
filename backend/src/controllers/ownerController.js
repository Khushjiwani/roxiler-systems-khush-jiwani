const { Store, Rating, User } = require('../models');

exports.getMyStoreDashboard = async (req, res) => {
  try {
    const store = await Store.findOne({
      where: { owner_id: req.user.id },
      include: [
        {
          model: Rating,
          as: 'ratings',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
        },
      ],
    });

    if (!store) return res.status(404).json({ message: 'No store found for this owner' });

    const ratings = store.ratings.map((r) => r.rating);
    const averageRating =
      ratings.length > 0
        ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
        : null;

    res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating,
        ratingCount: ratings.length,
        raters: store.ratings.map((r) => ({
          user: r.user,
          rating: r.rating,
          date: r.createdAt,
        })),
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
