import mongoose from 'mongoose';
import dotenv from 'dotenv';
// We need to use CommonJS for this quick script if the project is ESM but we want a quick run, 
// OR we can just use ESM since package.json says "type": "module"
// Let's stick to ESM to be safe with project config
import Application from './src/models/Application.js';
import Job from './src/models/Job.js';
import connectDB from './src/config/db.js';

dotenv.config();
connectDB();

const seedApps = async () => {
    try {
        await Application.deleteMany({});

        const jobs = await Job.find();
        if (jobs.length === 0) {
            console.log('No jobs found to attach applications to.');
            process.exit();
        }

        const apps = [
            {
                candidateName: "John Doe",
                email: "john@example.com",
                job: jobs[0]._id,
                status: "Pending"
            },
            {
                candidateName: "Jane Smith",
                email: "jane@example.com",
                job: jobs[0]._id,
                status: "Shortlisted"
            },
            {
                candidateName: "Mike Johnson",
                email: "mike@example.com",
                job: jobs[1]._id, // Different job
                status: "Reviewed"
            },
            {
                candidateName: "Sarah Connor",
                email: "sarah@example.com",
                job: jobs[1]._id,
                status: "Rejected"
            }
        ];

        await Application.insertMany(apps);
        console.log('Dummy applications seeded!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedApps();
