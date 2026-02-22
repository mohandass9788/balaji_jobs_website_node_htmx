import mongoose from 'mongoose';

const SettingSchema = new mongoose.Schema({
    email: {
        type: String,
        default: 'contact@sbassociates.com'
    },
    phone: {
        type: String,
        default: '+91 98765 43210'
    },
    whatsapp: {
        type: String,
        default: '+919876543210'
    },
    facebook: {
        type: String,
        default: '#'
    },
    twitter: {
        type: String,
        default: '#'
    },
    linkedin: {
        type: String,
        default: '#'
    },
    instagram: {
        type: String,
        default: '#'
    },
    address: {
        type: String,
        default: '123 Marina Boulevard, Marina Bay Financial Centre, Singapore 018989'
    },
    aboutContent: {
        type: String,
        default: 'SB Associates is a premier executive search and recruitment firm based in Singapore, specializing in connecting top talent with industry-leading organizations across Asia. With decades of combined experience, our consultants bring deep sector expertise and an extensive network to every search assignment.'
    },
    aboutContent_ta: {
        type: String,
        default: 'SB அசோசியேட்ஸ் என்பது சிங்கப்பூரை தளமாகக் கொண்ட ஒரு முதன்மையான நிர்வாகத் தேடல் மற்றும் ஆட்சேர்ப்பு நிறுவனமாகும், இது ஆசியா முழுவதும் உள்ள தொழில்துறை முன்னணி நிறுவனங்களுடன் சிறந்த திறமைகளை இணைப்பதில் நிபுணத்துவம் பெற்றது.'
    }
}, { timestamps: true });

const Setting = mongoose.model('Setting', SettingSchema);
export default Setting;
