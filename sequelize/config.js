const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  development: {
    dialect: process.env.DATABASE_DIALECT,
    database: process.env.DATABASE_NAME,
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT),
    username: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
  },
  test: {
    dialect: 'postgres',
    database: 'test_db',
    host: 'localhost',
    port: 5433,
    username: 'test_user',
    password: 'test_password',
  },
  production: {
    dialect: process.env.DATABASE_DIALECT,
    database: process.env.DATABASE_NAME,
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT),
    username: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
  },
};
