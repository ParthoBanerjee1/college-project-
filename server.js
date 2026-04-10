const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const { connectDB, Student, Attendance, Timetable, Result, Notice, SampleData } = require('./models');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files (HTML/CSS/JS)
app.use(express.static(path.join(__dirname)));

// ==================== API Routes ====================

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'API is running', database: 'MongoDB' });
});

// Login endpoint
app.post('/api/login', async (req, res) => {
    const { student_id, password } = req.body;

    try {
        await connectDB();
        const student = await Student.findOne({ student_id });

        if (student && await bcrypt.compare(password, student.password)) {
            return res.json({
                success: true,
                user: {
                    id: student._id,
                    student_id: student.student_id,
                    name: student.name,
                    email: student.email,
                    gender: student.gender,
                    semester: student.semester,
                    branch: student.branch,
                    section: student.section
                },
                message: 'Login successful'
            });
        }

        res.status(401).json({ success: false, message: 'Invalid credentials' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
});

// Signup endpoint
app.post('/api/signup', async (req, res) => {
    const { student_id, name, email, password, gender, semester, branch, section } = req.body;

    if (!student_id || !name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    try {
        await connectDB();
        // Check if student already exists
        const existing = await Student.findOne({ $or: [{ student_id }, { email }] });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: existing.student_id === student_id ? 'Student ID already exists' : 'Email already registered'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newStudent = new Student({
            student_id,
            name,
            email,
            password: hashedPassword,
            gender,
            semester: semester || 4,
            branch: branch || 'CE',
            section: section || 'A'
        });

        await newStudent.save();

        res.status(201).json({
            success: true,
            user: {
                id: newStudent._id,
                student_id: newStudent.student_id,
                name: newStudent.name,
                email: newStudent.email,
                gender: newStudent.gender,
                semester: newStudent.semester,
                branch: newStudent.branch,
                section: newStudent.section
            },
            message: 'Account created successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
});

// Get student details
app.get('/api/student/:student_id', async (req, res) => {
    try {
        await connectDB();
        const student = await Student.findOne({ student_id: req.params.student_id });

        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }

        res.json({
            id: student._id,
            student_id: student.student_id,
            name: student.name,
            email: student.email,
            gender: student.gender,
            semester: student.semester,
            branch: student.branch,
            section: student.section
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get attendance records
app.get('/api/attendance/:student_id', async (req, res) => {
    try {
        await connectDB();
        const populate = req.query.populate === 'true';
        let query = Attendance.find({ student_id: req.params.student_id }).sort({ date: -1 });
        
        if (populate) {
            query = query.populate('student');
        }
        
        const attendance = await query;

        res.json(attendance.map(att => {
            const result = {
                id: att._id,
                student_id: att.student_id,
                subject: att.subject,
                date: att.date,
                status: att.status
            };
            if (populate && att.student) {
                result.student_name = att.student.name;
                result.student_email = att.student.email;
                result.student_branch = att.student.branch;
                result.student_semester = att.student.semester;
            }
            return result;
        }));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get timetable
app.get('/api/timetable/:semester/:section', async (req, res) => {
    try {
        await connectDB();
        const timetable = await Timetable.find({ 
            semester: parseInt(req.params.semester), 
            section: req.params.section 
        }).sort({ day: 1 });

        // Group by day
        const grouped = {};
        timetable.forEach(entry => {
            if (!grouped[entry.day]) {
                grouped[entry.day] = [];
            }
            grouped[entry.day].push({
                id: entry._id,
                time_slot: entry.time_slot,
                subject: entry.subject,
                instructor: entry.instructor,
                room: entry.room
            });
        });

        res.json(grouped);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get exam results
app.get('/api/results/:student_id', async (req, res) => {
    try {
        await connectDB();
        const results = await Result.find({ student_id: req.params.student_id }).sort({ created_at: -1 });

        res.json(results.map(result => ({
            id: result._id,
            student_id: result.student_id,
            subject: result.subject,
            marks: result.marks,
            total_marks: result.total_marks,
            grade: result.grade,
            exam_type: result.exam_type
        })));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get all notices
app.get('/api/notices', async (req, res) => {
    try {
        await connectDB();
        const now = new Date();
        const notices = await Notice.find({
            $or: [
                { expires_at: null },
                { expires_at: { $gte: now } }
            ]
        }).sort({ created_at: -1 });

        res.json(notices.map(notice => ({
            id: notice._id,
            title: notice.title,
            content: notice.content,
            category: notice.category,
            created_at: notice.created_at,
            expires_at: notice.expires_at
        })));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get attendance summary
app.get('/api/attendance-summary/:student_id', async (req, res) => {
    try {
        await connectDB();
        const attendance = await Attendance.find({ student_id: req.params.student_id });
        
        // Group by subject and calculate summary
        const summaryMap = {};
        attendance.forEach(att => {
            if (!summaryMap[att.subject]) {
                summaryMap[att.subject] = { subject: att.subject, present: 0, absent: 0, leave: 0, total: 0 };
            }
            summaryMap[att.subject].total++;
            if (att.status === 'Present') summaryMap[att.subject].present++;
            else if (att.status === 'Absent') summaryMap[att.subject].absent++;
            else if (att.status === 'Leave') summaryMap[att.subject].leave++;
        });

        res.json(Object.values(summaryMap));
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Google OAuth Sign-In endpoint
app.post('/api/google-login', async (req, res) => {
    const { credential, autoSignUp } = req.body;

    if (!credential) {
        return res.status(400).json({ success: false, message: 'Credential token missing' });
    }

    try {
        await connectDB();

        // Decode JWT token (Google token structure)
        // In production, use google-auth-library to verify: npm install google-auth-library
        // For now, we parse the payload directly (not recommended for production)
        const base64Url = credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64).split('').map(c => {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join('')
        );
        const tokenPayload = JSON.parse(jsonPayload);

        const { email, name, picture, sub: googleId } = tokenPayload;

        // Check if student exists with this email
        let student = await Student.findOne({ email });

        if (!student) {
            if (!autoSignUp) {
                return res.status(404).json({
                    success: false,
                    message: 'Email not registered. Create account first or sign up.',
                    studentNotFound: true
                });
            }

            // Auto-create student account from Google
            const defaultStudentId = `GOOGLE-${googleId.substring(0, 8)}`;
            const hashedPassword = await bcrypt.hash(googleId, 10); // Use Google ID as password backup

            student = new Student({
                student_id: defaultStudentId,
                name: name || 'Google User',
                email: email,
                password: hashedPassword,
                gender: 'not-specified',
                semester: 4,
                branch: 'CE',
                section: 'A'
            });

            await student.save();
        }

        return res.json({
            success: true,
            user: {
                id: student._id,
                student_id: student.student_id,
                name: student.name,
                email: student.email,
                gender: student.gender,
                semester: student.semester,
                branch: student.branch,
                section: student.section
            },
            message: 'Google login successful'
        });
    } catch (error) {
        console.error('Google login error:', error);
        res.status(500).json({
            success: false,
            message: 'Google authentication failed',
            error: error.message
        });
    }
});

// Start server
app.listen(PORT, async () => {
    try {
        await connectDB();
        console.log(`✅ Server running on http://localhost:${PORT}`);
        console.log('Database: MongoDB (bcrypt secure)');
    } catch (error) {
        console.error('Startup error:', error.message);
    }
});
