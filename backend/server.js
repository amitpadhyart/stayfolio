const dotenv = require('dotenv');
dotenv.config();

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION 💥 Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

const connectDB = require('./config/db');
const app = require('./app');

connectDB();

const port = process.env.PORT || 5000;
const server = app.listen(port, () => {
  console.log(`Stayfolio API running on port ${port} [${process.env.NODE_ENV || 'development'}]`);
});

process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION 💥 Shutting down...');
  console.error(err.name, err.message);
  server.close(() => process.exit(1));
});
