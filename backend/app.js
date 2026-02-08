const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const multer = require('multer');
const offreRoutes = require('./routes/offreRoutes');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const clientRoutes = require('./routes/clientRoutes');
const prospectRoutes = require('./routes/prospectRoutes');
const tacheRoutes = require('./routes/tacheRoutes');
const articleRoutes = require('./routes/articleRoutes');
const venteRoutes = require('./routes/venteRoutes');
const calendarRoutes = require('./routes/calendarRoutes');
const interactionRoutes = require('./routes/interactionRoutes');
const AppError = require('./utils/appError');
const devisRoutes = require('./routes/devis.routes');
const factureRoutes = require('./routes/factureRoutes')
const globalErrorHandler = require('./middlewares/errorHandler');

const app = express();

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(helmet());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api', limiter);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

app.use(mongoSanitize());
app.use(xss());
app.use(hpp());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/offres', offreRoutes);

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/prospects', prospectRoutes);
app.use('/api/taches', tacheRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/ventes', venteRoutes);
app.use('/api/events', calendarRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/devis', devisRoutes);
app.use('/api/factures', factureRoutes);

app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ 
      status: 'error',
      message: 'File upload error: ' + err.message 
    });
  }
  next(err);
});

app.use(globalErrorHandler);

module.exports = app;