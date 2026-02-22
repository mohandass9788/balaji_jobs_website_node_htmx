const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');
const connectDB = require('./src/config/db');

dotenv.config();
connectDB();

const seedAdmin = async () => {
    try {
        // Check if admin exists
        const email = 'admin@sbassociates.com';
        const adminExists = await User.findOne({ email });

        if (adminExists) {
            console.log('Admin user already exists');
            process.exit();
        }

        await User.create({
            name: 'Admin User',
            email: email,
            password: 'password123',
            role: 'admin'
        });

        console.log('Admin User Created!');
        console.log('Email: admin@sbassociates.com');
        console.log('Password: password123');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedAdmin();
