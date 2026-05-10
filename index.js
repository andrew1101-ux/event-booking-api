require('dotenv').config();
const express = require('express');
const sequelize = require('./config/database');
require('./models'); // load all models and associations

const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const venueRoutes = require('./routes/venues');
const eventRoutes = require('./routes/events');
const attendeeRoutes = require('./routes/attendees');
const registrationRoutes = require('./routes/registrations');

const app = express();
const PORT = process.env.PORT || 3000;

// Body parser
app.use(express.json());

// Custom logger middleware
app.use(logger);

// Routes
app.use('/venues', venueRoutes);
app.use('/events', eventRoutes);
app.use('/attendees', attendeeRoutes);
app.use('/registrations', registrationRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Event Booking API is running', version: '1.0.0' });
});

// 404 catch-all
app.use(notFound);

// Global error handler (4 params required)
app.use(errorHandler);

// Sync DB and start server
sequelize
  .sync({ alter: true })
  .then(() => {
    console.log('Database synced successfully');
    app.listen(PORT, () => {
      console.log(`Event Booking API server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to database:', err.message);
    process.exit(1);
  });
