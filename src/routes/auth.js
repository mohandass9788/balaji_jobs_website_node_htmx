import express from 'express';
const router = express.Router();
import User from '../models/User.js';
import Application from '../models/Application.js';
import { protect } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';

// Multer config for profile photos
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/images/profiles/');
    },
    filename: function (req, file, cb) {
        cb(null, `user-${req.session.user.id}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 102400 }, // 100KB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only images (jpeg, jpg, png, webp) are allowed'));
    }
});

// POST /profile/upload-photo - Upload Profile Photo
router.post('/profile/upload-photo', protect, (req, res, next) => {
    upload.single('profilePhoto')(req, res, function (err) {
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.redirect('/profile?error=Image too large. Max limit is 100KB');
            }
            return res.redirect(`/profile?error=${err.message}`);
        } else if (err) {
            return res.redirect(`/profile?error=${err.message}`);
        }
        next();
    });
}, async (req, res) => {
    try {
        if (!req.file) {
            return res.redirect('/profile?error=Please select an image');
        }

        const photoUrl = `/images/profiles/${req.file.filename}`;
        await User.findByIdAndUpdate(req.session.user.id, { profilePhoto: photoUrl });

        res.redirect('/profile?success=Profile photo updated');
    } catch (err) {
        console.error(err);
        res.redirect('/profile?error=Error uploading photo');
    }
});

// GET /register - Render Register Page
router.get('/register', (req, res) => {
    res.render('register', { title: 'Register' });
});

// POST /register - Register User
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, mobile } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.render('register', {
                title: 'Register',
                error: 'User already exists'
            });
        }

        // Check if mobile exists
        const mobileExists = await User.findOne({ mobile });
        if (mobileExists) {
            return res.render('register', {
                title: 'Register',
                error: 'Mobile number already registered'
            });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password,
            mobile
        });

        // Log user in immediately
        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email
        };

        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.render('register', {
            title: 'Register',
            error: 'Server Error'
        });
    }
});

// GET /login - Render Login Page
router.get('/login', (req, res) => {
    res.render('login', { title: 'Login' });
});

// POST /login - Login User
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate email & password
        if (!email || !password) {
            return res.render('login', {
                title: 'Login',
                error: 'Please provide an email and password'
            });
        }

        // Check for user
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.render('login', {
                title: 'Login',
                error: 'Invalid credentials'
            });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.render('login', {
                title: 'Login',
                error: 'Invalid credentials'
            });
        }

        // Update last login
        user.lastLogin = Date.now();
        await user.save();

        // Create session
        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email
        };

        res.redirect('/');
    } catch (err) {
        console.error(err);
        res.render('login', {
            title: 'Login',
            error: 'Server Error'
        });
    }
});

// GET /logout - Logout User
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

// GET /profile - User Profile
router.get('/profile', protect, async (req, res) => {
    const user = await User.findById(req.session.user.id);
    const applications = await Application.find({ user: user._id })
        .populate('job')
        .sort({ appliedAt: -1 });

    res.render('profile', {
        title: 'My Profile',
        user,
        applications
    });
});

// POST /profile - Update Profile
router.post('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id).select('+password');

        if (req.body.name) user.name = req.body.name;
        if (req.body.resumeLink) user.resumeLink = req.body.resumeLink;

        // Update password if provided
        if (req.body.password && req.body.password.length > 0) {
            user.password = req.body.password;
        }

        await user.save();

        // Update session info
        req.session.user.name = user.name;

        res.render('profile', {
            title: 'My Profile',
            user,
            success: 'Profile updated successfully'
        });
    } catch (err) {
        console.error(err);
        res.render('profile', {
            title: 'My Profile',
            user: req.session.user,
            error: 'Error updating profile'
        });
    }
});

export default router;
