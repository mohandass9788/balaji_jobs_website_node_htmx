import express from 'express';
const router = express.Router();
import Setting from '../models/Setting.js';

// GET /about
router.get('/about', async (req, res) => {
    try {
        const settings = await Setting.findOne() || {};
        res.render('about', {
            title: 'About Us | SB Associates',
            settings
        });
    } catch (err) {
        console.error(err);
        res.render('about', { title: 'About Us | SB Associates', settings: {} });
    }
});

// GET /contact
router.get('/contact', async (req, res) => {
    try {
        const settings = await Setting.findOne() || {};
        res.render('contact', {
            title: 'Contact Us | SB Associates',
            settings
        });
    } catch (err) {
        console.error(err);
        res.render('contact', { title: 'Contact Us | SB Associates', settings: {} });
    }
});

export default router;
