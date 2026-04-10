const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// MongoDB Connection URI
// For local MongoDB: 'mongodb://localhost:27017/college'
// For MongoDB Atlas: 'mongodb+srv://<username>:<password>@cluster.mongodb.net/college'
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/college';

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB Connected successfully!');
    } catch (error) {
        console.error('MongoDB Connection Error:', error.message);
        process.exit(1);
    }
};

// Student Schema
const studentSchema = new mongoose.Schema({
    student_id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    gender: { type: String, required: true },
    semester: { type: Number, required: true, default: 4 },
    branch: { type: String, required: true, default: 'CE' },
    section: { type: String, required: true, default: 'A' },
    created_at: { type: Date, default: Date.now }
});

// Attendance Schema
const attendanceSchema = new mongoose.Schema({
    student_id: { type: String, required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    subject: { type: String, required: true },
    date: { type: Date, required: true },
    status: { type: String, default: 'Present' }, // Present, Absent, Leave
    created_at: { type: Date, default: Date.now }
});

// Result Schema
const resultSchema = new mongoose.Schema({
    student_id: { type: String, required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    subject: { type: String, required: true },
    marks: { type: Number, required: true },
    total_marks: { type: Number, default: 100 },
    grade: { type: String },
    exam_type: { type: String },
    created_at: { type: Date, default: Date.now }
});

// Timetable Schema
const timetableSchema = new mongoose.Schema({
    semester: { type: Number, required: true },
    section: { type: String, required: true },
    day: { type: String, required: true },
    time_slot: { type: String, required: true },
    subject: { type: String, required: true },
    instructor: { type: String },
    room: { type: String }
});

// Notice Schema
const noticeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String },
    created_at: { type: Date, default: Date.now },
    expires_at: { type: Date }
});

// SampleData Schema - Aggregates all sample documents in one place
const sampleDataSchema = new mongoose.Schema({
    data_type: { type: String, required: true }, // student, attendance, timetable, result, notice
    reference_id: { type: mongoose.Schema.Types.ObjectId },
    data_json: { type: String, required: true }, // JSON string of the sample data
    description: { type: String },
    created_at: { type: Date, default: Date.now }
});

// Create models
const Student = mongoose.model('Student', studentSchema);
const Attendance = mongoose.model('Attendance', attendanceSchema);
const Timetable = mongoose.model('Timetable', timetableSchema);
const Result = mongoose.model('Result', resultSchema);
const Notice = mongoose.model('Notice', noticeSchema);
const SampleData = mongoose.model('SampleData', sampleDataSchema);

module.exports = {
    connectDB,
    Student,
    Attendance,
    Timetable,
    Result,
    Notice,
    SampleData
};

