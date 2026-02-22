import express from 'express';
const router = express.Router();
import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Setting from '../models/Setting.js';
import multer from 'multer';
import path from 'path';
import Tesseract from 'tesseract.js';

// Multer Storage
const storage = multer.diskStorage({
    destination: './public/uploads/',
    filename: function (req, file, cb) {
        cb(null, 'company-' + Date.now() + path.extname(file.originalname));
    }
});

// Init Upload
const upload = multer({
    storage: storage,
    limits: { fileSize: 5000000 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    }
});

// Check File Type
function checkFileType(file, cb) {
    const filetypes = /jpeg|jpg|png|gif|svg|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb('Error: Images Only!');
    }
}

// Middleware to protect admin routes
const protectAdmin = (req, res, next) => {
    if (req.session.user && req.session.user.role === 'admin') {
        return next();
    }
    res.redirect('/admin/login');
};

// GET /admin/login - Render Admin Login
router.get('/admin/login', (req, res) => {
    res.render('admin/login', { title: 'Admin Login', layout: false }); // No default layout for admin login
});

// POST /admin/login - Admin Authentication
router.post('/admin/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate
        if (!email || !password) {
            return res.render('admin/login', {
                title: 'Admin Login',
                layout: false,
                error: 'Please provide email and password'
            });
        }

        // Check user
        const user = await User.findOne({ email }).select('+password');

        if (!user || user.role !== 'admin') {
            return res.render('admin/login', {
                title: 'Admin Login',
                layout: false,
                error: 'Invalid admin credentials'
            });
        }

        // Check password
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.render('admin/login', {
                title: 'Admin Login',
                layout: false,
                error: 'Invalid admin credentials'
            });
        }

        // Session
        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        res.redirect('/admin/dashboard');

    } catch (err) {
        console.error(err);
        res.render('admin/login', {
            title: 'Admin Login',
            layout: false,
            error: 'Server Error'
        });
    }
});

// GET /admin/dashboard - Admin Dashboard
router.get('/admin/dashboard', protectAdmin, async (req, res) => {
    try {
        res.render('admin/dashboard', {
            title: 'Dashboard',
            layout: 'admin-layout',
            // user is handled by sidebar component
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// HTMX COMPONENTS

// 1. User Info Component
router.get('/admin/components/user-info', protectAdmin, (req, res) => {
    res.render('admin/components/user-info', {
        layout: false,
        user: req.session.user
    });
});

// 2. Dashboard Stats Component
router.get('/admin/components/dashboard-stats', protectAdmin, async (req, res) => {
    try {
        const jobCount = await Job.countDocuments();
        const appCount = await Application.countDocuments();
        const shortlistedCount = await Application.countDocuments({ status: 'Shortlisted' });

        res.render('admin/components/dashboard-stats', {
            layout: false,
            jobCount,
            appCount,
            shortlistedCount
        });
    } catch (err) {
        res.status(500).send('Error loading stats');
    }
});

// 3. Recent Applications Component
router.get('/admin/components/recent-applications', protectAdmin, async (req, res) => {
    try {
        const recentApps = await Application.find()
            .sort({ appliedAt: -1 })
            .limit(5)
            .populate('job', 'title');

        res.render('admin/components/recent-applications', {
            layout: false,
            recentApps
        });
    } catch (err) {
        res.status(500).send('Error loading applications');
    }
});

// POST /admin/jobs/create - Create New Job
router.post('/admin/jobs/create', protectAdmin, upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'image', maxCount: 1 }
]), async (req, res) => {
    try {
        let logoPath = '/images/default-logo.png';
        if (req.files && req.files.logo) {
            logoPath = `/uploads/${req.files.logo[0].filename}`;
        } else if (req.body.existingLogo) {
            logoPath = req.body.existingLogo;
        }

        let adImagePath = '';
        if (req.files && req.files.image) {
            adImagePath = `/uploads/${req.files.image[0].filename}`;
        }

        const jobData = {
            title: req.body.title,
            title_ta: req.body.title_ta,
            company: req.body.company,
            company_ta: req.body.company_ta,
            location: req.body.location,
            location_ta: req.body.location_ta,
            salary: req.body.salary,
            type: req.body.type,
            startDate: req.body.startDate || Date.now(),
            endDate: req.body.endDate,
            experience_level: req.body.experience_level,
            description: req.body.description,
            description_ta: req.body.description_ta,
            requirements: req.body.requirements,
            requirements_ta: req.body.requirements_ta,
            visa_sponsorship: req.body.visa_sponsorship === 'true',
            accommodation: req.body.accommodation === 'true',
            relocation_allowance: req.body.relocation_allowance === 'true',
            logo: logoPath,
            image: adImagePath
        };

        await Job.create(jobData);
        req.session.success = 'Job posted successfully!';
        res.redirect('/admin/jobs');

    } catch (err) {
        console.error(err);
        req.session.error = 'Error creating job: ' + err.message;
        res.redirect('/admin/jobs');
    }
});

// POST /admin/jobs/update/:id - Update Job
router.post('/admin/jobs/update/:id', protectAdmin, upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'image', maxCount: 1 }
]), async (req, res) => {
    try {
        const jobData = {
            title: req.body.title,
            title_ta: req.body.title_ta,
            company: req.body.company,
            company_ta: req.body.company_ta,
            location: req.body.location,
            location_ta: req.body.location_ta,
            salary: req.body.salary,
            type: req.body.type,
            startDate: req.body.startDate,
            endDate: req.body.endDate,
            experience_level: req.body.experience_level,
            description: req.body.description,
            description_ta: req.body.description_ta,
            requirements: req.body.requirements,
            requirements_ta: req.body.requirements_ta,
            visa_sponsorship: req.body.visa_sponsorship === 'true',
            accommodation: req.body.accommodation === 'true',
            relocation_allowance: req.body.relocation_allowance === 'true'
        };

        if (req.files) {
            if (req.files.logo) {
                jobData.logo = `/uploads/${req.files.logo[0].filename}`;
            }
            if (req.files.image) {
                jobData.image = `/uploads/${req.files.image[0].filename}`;
            }
        }

        await Job.findByIdAndUpdate(req.params.id, jobData);
        req.session.success = 'Job updated successfully!';
        res.redirect('/admin/jobs');

    } catch (err) {
        console.error(err);
        req.session.error = 'Error updating job: ' + err.message;
        res.redirect('/admin/jobs');
    }
});

// GET /admin/jobs/delete/:id - Delete Job
router.get('/admin/jobs/delete/:id', protectAdmin, async (req, res) => {
    try {
        await Job.findByIdAndDelete(req.params.id);
        req.session.success = 'Job deleted successfully!';
        res.redirect('/admin/jobs');
    } catch (err) {
        console.error(err);
        req.session.error = 'Error deleting job: ' + err.message;
        res.redirect('/admin/jobs');
    }
});

// GET /admin/jobs - My Jobs
router.get('/admin/jobs', protectAdmin, async (req, res) => {
    try {
        const jobs = await Job.find().sort({ postedAt: -1 });
        const success = req.session.success;
        const error = req.session.error;

        // Clear messages from session
        delete req.session.success;
        delete req.session.error;

        res.render('admin/jobs', {
            title: 'My Jobs',
            layout: 'admin-layout',
            user: req.session.user,
            jobs,
            success,
            error
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// GET /admin/candidates - Find Candidates
router.get('/admin/candidates', protectAdmin, async (req, res) => {
    try {
        const { name, job, status } = req.query;
        let query = {};

        if (name) {
            query.candidateName = { $regex: name, $options: 'i' };
        }
        if (job) {
            query.job = job;
        }
        if (status) {
            query.status = status;
        }

        const applications = await Application.find(query).populate('job').sort({ appliedAt: -1 });
        const jobs = await Job.find().select('title'); // Fetch jobs for filter dropdown

        res.render('admin/candidates', {
            title: 'Candidates',
            layout: 'admin-layout',
            user: req.session.user,
            applications,
            jobs,
            filters: req.query // Pass current filters back to view
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// GET /admin/candidates/:id - View Candidate Details
router.get('/admin/candidates/:id', protectAdmin, async (req, res) => {
    try {
        const currentApp = await Application.findById(req.params.id).populate('job');

        if (!currentApp) {
            return res.redirect('/admin/candidates');
        }

        // Find all applications by this candidate's email
        const history = await Application.find({ email: currentApp.email }).populate('job').sort({ appliedAt: -1 });

        res.render('admin/candidate-details', {
            title: 'Candidate Details',
            layout: 'admin-layout',
            user: req.session.user,
            candidate: {
                name: currentApp.candidateName,
                email: currentApp.email,
                phone: currentApp.phone || 'N/A', // If you have phone field
                resume: currentApp.resume // If you have resume field
            },
            applications: history
        });
    } catch (err) {
        console.error(err);
        res.redirect('/admin/candidates');
    }
});

// POST /admin/applications/status - Update Application Status
router.post('/admin/applications/status', protectAdmin, async (req, res) => {
    try {
        const { applicationId, status } = req.body;
        await Application.findByIdAndUpdate(applicationId, { status });

        // Redirect back with success message
        res.redirect('/admin/candidates?success=Status updated successfully');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// GET /admin/profile - Company Profile
router.get('/admin/profile', protectAdmin, async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id);
        const settings = await Setting.findOne() || await Setting.create({});

        res.render('admin/company-profile', {
            title: 'Company Profile',
            layout: 'admin-layout',
            user: user,
            settings: settings
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// POST /admin/settings/update - Update Global Settings
router.post('/admin/settings/update', protectAdmin, async (req, res) => {
    try {
        const { email, phone, whatsapp, facebook, twitter, linkedin, instagram, address, aboutContent, aboutContent_ta } = req.body;

        await Setting.findOneAndUpdate({}, {
            email,
            phone,
            whatsapp,
            facebook,
            twitter,
            linkedin,
            instagram,
            address,
            aboutContent,
            aboutContent_ta
        }, { upsert: true });

        res.redirect('/admin/profile?success=Settings updated successfully');
    } catch (err) {
        console.error(err);
        res.redirect('/admin/profile?error=Error updating settings');
    }
});

// GET /admin/ai-post-job - AI Job Posting Page
router.get('/admin/ai-post-job', protectAdmin, (req, res) => {
    res.render('admin/ai-post-job', {
        title: 'AI Assisted Posting',
        layout: 'admin-layout',
        user: req.session.user
    });
});

// POST /admin/ai-post-job/process - Process Image (Simulation)
router.post('/admin/ai-post-job/process', protectAdmin, upload.single('jobAdImage'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send('Please upload an image');
        }

        // Real OCR using Tesseract.js
        console.log('Starting OCR on:', req.file.path);
        const { data: { text } } = await Tesseract.recognize(
            req.file.path,
            'eng'
        );
        console.log('Extracted Text:', text);

        // Simple parsing logic
        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 3);

        const aiSuggestion = {
            rawText: text,
            title: lines[0] || '',
            company: lines[1] || '',
            location: lines.find(l => l.toLowerCase().includes('location') || l.toLowerCase().includes('remote') || l.toLowerCase().includes('hyderabad') || l.toLowerCase().includes('bangalore')) || '',
            salary: lines.find(l => l.toLowerCase().includes('salary') || l.toLowerCase().includes('pa') || l.toLowerCase().includes('lpa') || l.toLowerCase().includes('range')) || '',
            type: lines.find(l => l.toLowerCase().includes('full-time') || l.toLowerCase().includes('contract') || l.toLowerCase().includes('permanent')) || 'Full-time',
            description: lines.slice(2, 6).join('\n') || '',
            requirements: lines.slice(6, 12).join('\n') || '',
            experience_level: lines.find(l => l.toLowerCase().includes('experience') || l.toLowerCase().includes('exp') || l.toLowerCase().includes('years')) || ''
        };

        res.render('admin/ai-post-job', {
            title: 'Review AI Suggestion',
            layout: 'admin-layout',
            user: req.session.user,
            aiSuggestion: aiSuggestion,
            previewMode: true
        });

    } catch (err) {
        console.error(err);
        res.status(500).send('Error processing image');
    }
});

// POST /admin/ai-post-job/confirm - Confirm AI Suggestion and pre-fill form
router.post('/admin/ai-post-job/confirm', protectAdmin, (req, res) => {
    res.render('admin/post-job', {
        title: 'Post Job (AI Suggested)',
        layout: 'admin-layout',
        user: req.session.user,
        job: req.body, // The edited data from the preview card
        isAI: true
    });
});

// POST /admin/ai/extract-words - Extract unique words from an image for sidebar chips
router.post('/admin/ai/extract-words', protectAdmin, upload.single('jobAdImage'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Please upload an image' });
        }

        const { data: { text } } = await Tesseract.recognize(
            req.file.path,
            'eng'
        );

        // Split into words, clean up, and remove duplicates/short strings
        const words = [...new Set(
            text.split(/[\s,.;:()!?"']+/)
                .map(w => w.trim())
                .filter(w => w.length > 2)
        )];

        res.json({ words });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error processing image' });
    }
});

export default router;
