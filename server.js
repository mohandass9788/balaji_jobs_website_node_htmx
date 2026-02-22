import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import ejs from 'ejs';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import connectDB from './src/config/db.js';
import i18n from './src/middleware/i18n.js';
import jobRoutes from './src/routes/jobs.js';
import authRoutes from './src/routes/auth.js';
import adminRoutes from './src/routes/admin.js';
import pageRoutes from './src/routes/pages.js';

// Resolving __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Static folder
app.use(express.static(path.join(__dirname, 'public')));

import expressLayouts from 'express-ejs-layouts';
// ... imports

// View Engine
app.use(expressLayouts);
app.set('layout', 'layout'); // default layout

// HTMX specific: Disable layout for partial page updates
app.use((req, res, next) => {
    if (req.headers['hx-request']) {
        res.locals.layout = false;
    }
    next();
});

app.engine('html', ejs.renderFile);
app.set('view engine', 'html');
app.set('views', path.join(__dirname, 'src', 'views'));


app.use(session({
    secret: 'secret key', // In production, move to .env
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI })
}));

// Make user available to all views
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.path = req.path;
    next();
});

// i18n Middleware
app.use(i18n);

import settingsMiddleware from './src/middleware/settings.js';
app.use(settingsMiddleware);

app.use('/', jobRoutes);
app.use('/', authRoutes);
app.use('/', adminRoutes);
app.use('/', pageRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

