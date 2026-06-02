const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const {
  DB_HOST = 'localhost',
  DB_PORT = 3306,
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'college_leave_db',
} = process.env;

async function setup() {
  console.log('Starting College Leave Management System database setup...');
  
  let connection;
  try {
    // 1. Connect without selecting database first (in case it doesn't exist)
    connection = await mysql.createConnection({
      host: DB_HOST,
      port: Number(DB_PORT),
      user: DB_USER,
      password: DB_PASSWORD,
      multipleStatements: true, // Enable multiple statements for schema execution
    });

    console.log(`Successfully connected to MySQL database server at ${DB_HOST}:${DB_PORT}`);

    // 2. Read and execute schema.sql
    const schemaPath = path.join(__dirname, '..', 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`schema.sql not found at ${schemaPath}`);
    }
    
    console.log('Reading schema.sql...');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('Creating database and tables...');
    await connection.query(schemaSql);
    console.log('Database and tables created/reset successfully.');

    // 3. Connect specifically to the newly created DB to insert seed data
    await connection.changeUser({ database: DB_NAME });

    // 4. Seed Default Users
    console.log('Seeding default users (Student, Faculty, Admin)...');
    
    const hashedPassword = await bcrypt.hash('password', 10);
    
    // Seed Student
    const [existingStudents] = await connection.execute(
      'SELECT id FROM students WHERE email = ?',
      ['student@college.edu']
    );
    let studentId;
    if (existingStudents.length === 0) {
      const [result] = await connection.execute(
        `INSERT INTO students (name, roll_number, email, password, department, phone) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          'Alex Mercer',
          'CS2026049',
          'student@college.edu',
          hashedPassword,
          'Computer Science',
          '+1 (555) 019-2834',
        ]
      );
      studentId = result.insertId;
      console.log('Seeded student: student@college.edu');
    } else {
      studentId = existingStudents[0].id;
      console.log('Student student@college.edu already exists.');
    }

    // Seed Faculty
    const [existingFaculty] = await connection.execute(
      'SELECT id FROM faculty WHERE email = ?',
      ['faculty@college.edu']
    );
    if (existingFaculty.length === 0) {
      await connection.execute(
        `INSERT INTO faculty (name, email, password, department, phone) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          'Dr. Sarah Jenkins',
          'faculty@college.edu',
          hashedPassword,
          'Computer Science',
          '+1 (555) 014-9821',
        ]
      );
      console.log('Seeded faculty: faculty@college.edu');
    } else {
      console.log('Faculty faculty@college.edu already exists.');
    }

    // Seed Admin
    const [existingAdmin] = await connection.execute(
      'SELECT id FROM admins WHERE email = ?',
      ['admin@college.edu']
    );
    if (existingAdmin.length === 0) {
      await connection.execute(
        `INSERT INTO admins (name, email, password) 
         VALUES (?, ?, ?)`,
        ['Dean Arthur Pendelton', 'admin@college.edu', hashedPassword]
      );
      console.log('Seeded admin: admin@college.edu');
    } else {
      console.log('Admin admin@college.edu already exists.');
    }

    // Seed Additional Students/Faculty for demo richness
    const [allStudentsCount] = await connection.execute('SELECT COUNT(*) as count FROM students');
    if (allStudentsCount[0].count <= 1) {
      const [studentResult] = await connection.execute(
        `INSERT INTO students (name, roll_number, email, password, department, phone) VALUES 
         (?, ?, ?, ?, ?, ?),
         (?, ?, ?, ?, ?, ?)`,
        [
          'Emma Watson', 'ME2026112', 'emma@college.edu', hashedPassword, 'Mechanical Engineering', '+1 (555) 018-3412',
          'John Doe', 'EE2026244', 'john@college.edu', hashedPassword, 'Electrical Engineering', '+1 (555) 017-7612'
        ]
      );
      console.log('Seeded additional demo students.');
    }

    const [allFacultyCount] = await connection.execute('SELECT COUNT(*) as count FROM faculty');
    if (allFacultyCount[0].count <= 1) {
      await connection.execute(
        `INSERT INTO faculty (name, email, password, department, phone) VALUES 
         (?, ?, ?, ?, ?),
         (?, ?, ?, ?, ?)`,
        [
          'Prof. Alan Turing', 'alan@college.edu', hashedPassword, 'Computer Science', '+1 (555) 015-8833',
          'Dr. Marie Curie', 'marie@college.edu', hashedPassword, 'Physics', '+1 (555) 012-4499'
        ]
      );
      console.log('Seeded additional demo faculty.');
    }

    // 5. Seed Leave Applications
    const [leavesCount] = await connection.execute('SELECT COUNT(*) as count FROM leaves');
    if (leavesCount[0].count === 0 && studentId) {
      await connection.execute(
        `INSERT INTO leaves (student_id, leave_type, reason, from_date, to_date, total_days, status, faculty_remark) VALUES 
         (?, 'Sick Leave', 'Suffering from severe seasonal flu and fever. Prescribed 3 days rest.', CURDATE() - INTERVAL 10 DAY, CURDATE() - INTERVAL 8 DAY, 3, 'Approved', 'Get well soon. Make up for missed classes.'),
         (?, 'Casual Leave', 'Attending sister\\'s wedding ceremony in Chicago.', CURDATE() + INTERVAL 2 DAY, CURDATE() + INTERVAL 5 DAY, 4, 'Pending', NULL),
         (?, 'Academic Leave', 'Representing the college at the National Robotics Symposium.', CURDATE() - INTERVAL 2 DAY, CURDATE() - INTERVAL 1 DAY, 2, 'Approved', 'Approved. Good luck at the event!'),
         (?, 'Sick Leave', 'Dental surgery scheduling and recovery.', CURDATE() - INTERVAL 20 DAY, CURDATE() - INTERVAL 20 DAY, 1, 'Rejected', 'Request must be made at least 24 hours in advance.')`,
        [studentId, studentId, studentId, studentId]
      );
      console.log('Seeded initial sample leave applications.');
    }

    console.log('Database setup completed successfully!');
  } catch (error) {
    console.error('Database setup failed:', error.message);
    console.log('\nNOTE: If you do not have MySQL running, the application will automatically fall back to an in-memory database configuration when started, so you can still run it without setting up MySQL!');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setup();
