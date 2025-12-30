const express = require('express');
const port = 3001;

const { connectToDb, getDb } = require('./db');

const app = express();

// Middleware to parse JSON bodies

app.use(express.json());

let db;

connectToDb((err) => {
    if (!err) {
        app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
        });

        db = getDb();

    } else {
        console.log('Failed to connect to database', err);
    }   
});

// RESTful API endpoints

// Endpoint to get all students with pagination
app.get('/api/students', (req, res) => {
    const page = req.query.p || 0;

    let students = [];
    const studentsPerPage = 10;

    db.collection('students')
    .find()
    .sort({ id: 1 })
    .skip(page * studentsPerPage)
    .limit(studentsPerPage)
    .forEach(student => students.push(student))
    .then(() => {
        res.status(200).json(students);
    })
    .catch(() => {
        res.status(500).json({ error: 'Could not fetch the students' });
    });
});

// Endpoint to get a single student by ID
app.get('/api/students/:id', (req, res) => {
    const studentId = parseInt(req.params.id);

    if (isNaN(studentId)) {
        return res.status(404).json({ error: 'Invalid student ID' });
    }

    db.collection('students')
    .findOne({ id: studentId })
    .then(student => {
        if (student) {  
            res.status(200).json(student);
        } else {
            res.status(404).json({ error: 'Student not found' });
        }
    })
    .catch(() => {
        res.status(500).json({ error: 'Could not fetch the student' });
    });
});

// Endpoint to add a new student
app.post('/api/students', (req, res) => {
    const newStudent = req.body;
    db.collection('students')
    .insertOne(newStudent)
    .then(result => {
        res.status(201).json({ result });
    })
    .catch(() => {
        res.status(500).json({ error: 'Could not add the student' });
    });
});

// Endpoint to update an existing student by ID
app.patch('/api/students/:id', (req, res) => {
    const studentId = parseInt(req.params.id);
    const updates = req.body;

    if (isNaN(studentId)) {
        return res.status(404).json({ error: 'Invalid student ID' });
    }

    db.collection('students')
    .updateOne({ id: studentId }, { $set: updates })
    .then(result => { 
            res.status(200).json({ result });
    })
    .catch(() => {
        res.status(500).json({ error: 'Could not update the student' });
    });
});

// Endpoint to delete a student by ID
app.delete('/api/students/:id', (req, res) => {
    const studentId = parseInt(req.params.id);
    if (isNaN(studentId)) {
        return res.status(404).json({ error: 'Invalid student ID' });
    }
    db.collection('students')
    .deleteOne({ id: studentId })
    .then(result => {
            res.status(200).json({ result });
    })
    .catch(() => {
        res.status(500).json({ error: 'Could not delete the student' });
    }); 
});