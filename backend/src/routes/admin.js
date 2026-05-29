const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

const adminOnly = [authenticate, authorize('admin')];

const passwordRules = body('password')
  .isLength({ min: 8, max: 16 }).withMessage('Password must be 8-16 characters')
  .matches(/[A-Z]/).withMessage('Must contain uppercase')
  .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage('Must contain special character');

router.get('/dashboard', adminOnly, adminController.getDashboard);
router.get('/users', adminOnly, adminController.getUsers);
router.get('/users/:id', adminOnly, adminController.getUserDetail);
router.post('/users', adminOnly, [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
  body('email').isEmail().withMessage('Invalid email'),
  body('address').isLength({ max: 400 }).withMessage('Address max 400 chars'),
  body('role').optional().isIn(['admin', 'user', 'store_owner']).withMessage('Invalid role'),
  passwordRules,
], adminController.createUser);

router.get('/stores', adminOnly, adminController.getStores);
router.post('/stores', adminOnly, [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
  body('email').isEmail().withMessage('Invalid email'),
  body('address').isLength({ max: 400 }).withMessage('Address max 400 chars'),
], adminController.createStore);

module.exports = router;
