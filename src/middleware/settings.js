import Setting from '../models/Setting.js';

const settingsMiddleware = async (req, res, next) => {
    try {
        let settings = await Setting.findOne();

        if (!settings) {
            // Create default settings if none exist
            settings = await Setting.create({});
        }

        res.locals.settings = settings;
        next();
    } catch (err) {
        console.error('Error in settings middleware:', err);
        // Fallback defaults
        res.locals.settings = {
            email: 'contact@sbassociates.com',
            phone: '+91 98765 43210',
            whatsapp: '+919876543210',
            facebook: '#',
            twitter: '#',
            linkedin: '#',
            instagram: '#',
            address: '123 Marina Boulevard, Marina Bay Financial Centre, Singapore 018989'
        };
        next();
    }
};

export default settingsMiddleware;
