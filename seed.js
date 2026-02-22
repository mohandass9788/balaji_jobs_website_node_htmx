import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Job from './src/models/Job.js';
import connectDB from './src/config/db.js';

dotenv.config();
connectDB();

const jobs = [
    {
        title: "Senior Product Designer",
        company: "Google • Mountain View, CA (Remote)",
        location: "Remote",
        type: "Full-time",
        salary: "$140k - $180k",
        description: "Google is looking for a Senior Product Designer to lead design initiatives for our cloud products. You will work with cross-functional teams to deliver exceptional user experiences.",
        logo: "https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg"
    },
    {
        title: "Frontend React Developer",
        company: "Spotify • New York, NY",
        location: "New York, NY",
        type: "Contract",
        salary: "$80 - $110/hr",
        description: "Join Spotify's web player team. Expert knowledge of React, Redux, and modern CSS is required. You will be building the next generation of music streaming interfaces.",
        logo: "https://upload.wikimedia.org/wikipedia/commons/8/84/Spotify_icon.svg"
    },
    {
        title: "Lead Data Scientist",
        company: "Netflix • Los Angeles, CA",
        location: "Los Angeles, CA",
        type: "Full-time",
        salary: "$180k - $250k",
        description: "Netflix is seeking a Lead Data Scientist to improve our personalization algorithms. Strong background in machine learning and python is essential.",
        logo: "https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg"
    },
    {
        title: "DevOps Engineer",
        company: "Amazon • Seattle, WA",
        location: "Seattle, WA",
        type: "Full-time",
        salary: "$130k - $160k",
        description: "Maintain and scale Amazon's global infrastructure. Experience with AWS, Docker, and Kubernetes is a must.",
        logo: "https://upload.wikimedia.org/wikipedia/commons/4/4a/Amazon_icon.svg"
    },
    {
        title: "Mobile App Developer (iOS)",
        company: "Apple • Cupertino, CA",
        location: "Cupertino, CA",
        type: "Part-time",
        salary: "$90k - $120k",
        description: "Help build the next version of iOS apps. Swift and SwiftUI expertise required.",
        logo: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg"
    }
];

const seedDB = async () => {
    try {
        await Job.deleteMany({});
        await Job.insertMany(jobs);
        console.log('Database Seeded with Premium Jobs!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDB();
