import express from 'express';
const router = express.Router();
import Job from '../models/Job.js';
import User from '../models/User.js';
import Application from '../models/Application.js';
import { protect } from '../middleware/auth.js';

// GET / - Render Home Page with Jobs
router.get('/', async (req, res) => {
    try {
        // Render Home Page
        res.render('index', {
            title: 'Job Portal'
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// GET /search - HTMX Search
router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        let query = {};

        if (q) {
            query = {
                $or: [
                    { title: { $regex: q, $options: 'i' } },
                    { company: { $regex: q, $options: 'i' } },
                    { location: { $regex: q, $options: 'i' } }
                ]
            };
        } else {
            // Default filter if no search term
            query = {};
        }

        const jobs = await Job.find(query).sort({ postedAt: -1 });

        // Get user's applied job IDs if logged in
        let appliedJobIds = [];
        if (req.session.user) {
            const applications = await Application.find({ user: req.session.user.id });
            appliedJobIds = applications.map(app => app.job.toString());
        }

        res.render('partials/job-list', { jobs, appliedJobIds, layout: false });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// GET /api/jobs/recent - Get Recent Jobs (API)
router.get('/api/jobs/recent', async (req, res) => {
    try {
        // Fetch 6 most recent jobs
        const jobs = await Job.find({}).sort({ postedAt: -1 }).limit(6);

        // Get user's applied job IDs if logged in
        let appliedJobIds = [];
        if (req.session.user) {
            const applications = await Application.find({ user: req.session.user.id });
            appliedJobIds = applications.map(app => app.job.toString());
        }

        res.render('partials/job-list', { jobs, appliedJobIds, layout: false });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// GET /jobs/:id - Job Details
router.get('/jobs/:id', async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).send('Job not found');

        let hasApplied = false;
        if (req.session.user) {
            const application = await Application.findOne({ user: req.session.user.id, job: job._id });
            hasApplied = !!application;
        }

        res.render('details', { title: job.title, job, hasApplied });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// GET /jobs/:id/apply - Render Application Portal
router.get('/jobs/:id/apply', protect, async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).send('Job not found');

        const user = await User.findById(req.session.user.id);

        // Check if user already applied
        const existingApplication = await Application.findOne({ user: user._id, job: job._id });

        // Get application stats for the user
        const applicationsCount = await Application.countDocuments({ user: user._id });
        const recentApplications = await Application.find({ user: user._id })
            .populate('job')
            .sort({ appliedAt: -1 })
            .limit(5);

        res.render('apply', {
            title: `Apply for ${job.title}`,
            job,
            user,
            hasApplied: !!existingApplication,
            stats: {
                applicationsCount,
                recentApplications
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// POST /jobs/:id/apply - Process Application
router.post('/jobs/:id/apply', protect, async (req, res) => {
    try {
        const { experience, interestedCountry, candidateName, email, resumeLink } = req.body;

        // Double check if already applied (security/concurrency)
        const existing = await Application.findOne({ user: req.session.user.id, job: req.params.id });
        if (existing) {
            return res.redirect(`/profile?error=You have already applied for this job`);
        }

        // Create application
        await Application.create({
            job: req.params.id,
            user: req.session.user.id,
            candidateName,
            email,
            resumeLink,
            status: 'Pending'
        });

        // Update user profile fields if provided
        await User.findByIdAndUpdate(req.session.user.id, {
            experience,
            interestedCountry,
            resumeLink
        });

        res.redirect('/profile?success=Application submitted successfully');
    } catch (err) {
        console.error(err);
        res.status(500).send('Error submitting application');
    }
});

export default router;
