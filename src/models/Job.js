import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    title_ta: { type: String, trim: true },
    company: {
        type: String,
        required: true,
        trim: true
    },
    company_ta: { type: String, trim: true },
    location: {
        type: String,
        required: true
        // e.g., "New York, NY" or "Remote"
    },
    location_ta: { type: String, trim: true },
    type: {
        type: String,
        enum: ['Full-Time', 'Part-Time', 'Contract', 'Freelance', 'Internship'],
        default: 'Full-Time'
    },
    salary: {
        type: String,
        // e.g., "$100k - $120k"
    },
    description: {
        type: String,
        required: true
    },
    description_ta: { type: String },
    logo: {
        type: String,
        // URL to company logo
        default: '/images/default-logo.png'
    },
    image: {
        type: String,
        // URL to the full job ad image
        default: ''
    },
    postedAt: {
        type: Date,
        default: Date.now
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: {
        type: Date
    },
    // New fields for Abroad Jobs
    requirements: {
        type: String, // Storing as newline-separated string for simplicity
        default: ''
    },
    requirements_ta: { type: String, default: '' },
    benefits: {
        type: String,
        default: ''
    },
    visa_sponsorship: {
        type: Boolean,
        default: false
    },
    accommodation: {
        type: Boolean,
        default: false
    },
    relocation_allowance: {
        type: Boolean,
        default: false
    },
    experience_level: {
        type: String,
        enum: ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'],
        default: 'Mid Level'
    }
});

export default mongoose.model('Job', jobSchema);
