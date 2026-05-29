const { Sequelize } = require('sequelize');
require('dotenv').config();

const dialect = process.env.DB_DIALECT || 'postgres';

const sequelizeOptions = {
  dialect,
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
};

if (dialect === 'sqlite') {
  sequelizeOptions.storage = process.env.DB_STORAGE || 'database.sqlite';
} else {
  sequelizeOptions.host = process.env.DB_HOST || 'localhost';
  sequelizeOptions.port = process.env.DB_PORT || 5432;
}

const sequelize = new Sequelize(
  dialect === 'sqlite' ? undefined : process.env.DB_NAME || 'roxiler_store_rating',
  dialect === 'sqlite' ? undefined : process.env.DB_USER || 'postgres',
  dialect === 'sqlite' ? undefined : process.env.DB_PASSWORD || 'password',
  sequelizeOptions
);

module.exports = sequelize;
