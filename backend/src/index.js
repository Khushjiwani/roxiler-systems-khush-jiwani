require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
require('./models'); // load models + associations

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const storeRoutes = require('./routes/stores');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stores', storeRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong' });
});

const PORT = process.env.PORT || 5000;

const seedAdmin = async () => {
  const { User } = require('./models');
  const existing = await User.findOne({ where: { email: 'admin@roxiler.com' } });
  if (!existing) {
    await User.create({
      name: 'System Administrator Roxiler',
      email: 'admin@roxiler.com',
      password: 'Admin@123',
      address: 'Roxiler Systems HQ, Mumbai, Maharashtra, India',
      role: 'admin',
    });
    console.log('✅ Default admin created: admin@roxiler.com / Admin@123');
  }
};

sequelize
  .sync({ alter: true })
  .then(async () => {
    console.log('✅ Database synced');
    await seedAdmin();
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  });
