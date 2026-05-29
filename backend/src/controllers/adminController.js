const { User, Store, Rating, sequelize } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const sequelizeInstance = require('../config/database');
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');

exports.getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count(),
    ]);
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', order = 'ASC' } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };
    if (role) where.role = role;

    const allowedSort = ['name', 'email', 'address', 'role', 'createdAt'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: [[sortField, sortOrder]],
    });

    // For store owners, attach their store's average rating
    const usersWithRating = await Promise.all(
      users.map(async (user) => {
        const userData = user.toJSON();
        if (user.role === 'store_owner') {
          const store = await Store.findOne({
            where: { owner_id: user.id },
            include: [{ model: Rating, as: 'ratings', attributes: ['rating'] }],
          });
          if (store) {
            const ratings = store.ratings.map((r) => r.rating);
            userData.averageRating =
              ratings.length > 0
                ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
                : null;
          }
        }
        return userData;
      })
    );

    res.json({ users: usersWithRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { name, email, password, address, role } = req.body;
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Email already in use' });

    const user = await User.create({ name, email, password, address, role: role || 'user' });
    res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUserDetail = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const userData = user.toJSON();
    if (user.role === 'store_owner') {
      const store = await Store.findOne({
        where: { owner_id: user.id },
        include: [{ model: Rating, as: 'ratings', attributes: ['rating'] }],
      });
      if (store) {
        const ratings = store.ratings.map((r) => r.rating);
        userData.averageRating =
          ratings.length > 0
            ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
            : null;
        userData.storeName = store.name;
      }
    }
    res.json({ user: userData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', order = 'ASC' } = req.query;
    const where = {};
    if (name) where.name = { [Op.iLike]: `%${name}%` };
    if (email) where.email = { [Op.iLike]: `%${email}%` };
    if (address) where.address = { [Op.iLike]: `%${address}%` };

    const allowedSort = ['name', 'email', 'address', 'createdAt'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      include: [
        { model: Rating, as: 'ratings', attributes: ['rating'] },
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
      ],
      order: [[sortField, sortOrder]],
    });

    const storesWithRating = stores.map((store) => {
      const s = store.toJSON();
      const ratings = s.ratings.map((r) => r.rating);
      s.averageRating =
        ratings.length > 0
          ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
          : null;
      s.ratingCount = ratings.length;
      delete s.ratings;
      return s;
    });

    res.json({ stores: storesWithRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createStore = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { name, email, address, owner_id } = req.body;
    const existing = await Store.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Store email already in use' });

    const store = await Store.create({ name, email, address, owner_id: owner_id || null });
    res.status(201).json({ store });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
