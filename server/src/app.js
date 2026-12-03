const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { env } = require('./config/env');
const { notFound, errorHandler } = require('./middleware/error');

// The app is built separately from the server so tests can import it without opening a port.
const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientOrigin }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/offers', require('./routes/offerRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/timetable', require('./routes/timetableRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
