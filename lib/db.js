const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const {
  DB_HOST = 'localhost',
  DB_PORT = 3306,
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'college_leave_db',
} = process.env;

let pool = null;
let useFallback = false;

// Default Mock Data in case MySQL is unavailable
const defaultHashedPassword = bcrypt.hashSync('password', 10);

const mockStore = {
  students: [
    { id: 1, name: 'Alex Mercer', roll_number: 'CS2026049', email: 'student@college.edu', password: defaultHashedPassword, department: 'Computer Science', phone: '+1 (555) 019-2834', created_at: new Date() },
    { id: 2, name: 'Emma Watson', roll_number: 'ME2026112', email: 'emma@college.edu', password: defaultHashedPassword, department: 'Mechanical Engineering', phone: '+1 (555) 018-3412', created_at: new Date() },
    { id: 3, name: 'John Doe', roll_number: 'EE2026244', email: 'john@college.edu', password: defaultHashedPassword, department: 'Electrical Engineering', phone: '+1 (555) 017-7612', created_at: new Date() }
  ],
  faculty: [
    { id: 1, name: 'Dr. Sarah Jenkins', email: 'faculty@college.edu', password: defaultHashedPassword, department: 'Computer Science', phone: '+1 (555) 014-9821', created_at: new Date() },
    { id: 2, name: 'Prof. Alan Turing', email: 'alan@college.edu', password: defaultHashedPassword, department: 'Computer Science', phone: '+1 (555) 015-8833', created_at: new Date() },
    { id: 3, name: 'Dr. Marie Curie', email: 'marie@college.edu', password: defaultHashedPassword, department: 'Physics', phone: '+1 (555) 012-4499', created_at: new Date() }
  ],
  admins: [
    { id: 1, name: 'Dean Arthur Pendelton', email: 'admin@college.edu', password: defaultHashedPassword, created_at: new Date() }
  ],
  leaves: [
    { id: 1, student_id: 1, leave_type: 'Sick Leave', reason: 'Suffering from severe seasonal flu and fever. Prescribed 3 days rest.', from_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), to_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), total_days: 3, status: 'Approved', faculty_remark: 'Get well soon. Make up for missed classes.', created_at: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000) },
    { id: 2, student_id: 1, leave_type: 'Casual Leave', reason: "Attending sister's wedding ceremony in Chicago.", from_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), to_date: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000), total_days: 4, status: 'Pending', faculty_remark: null, created_at: new Date() },
    { id: 3, student_id: 1, leave_type: 'Academic Leave', reason: 'Representing the college at the National Robotics Symposium.', from_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), to_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), total_days: 2, status: 'Approved', faculty_remark: 'Approved. Good luck at the event!', created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    { id: 4, student_id: 1, leave_type: 'Sick Leave', reason: 'Dental surgery scheduling and recovery.', from_date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), to_date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), total_days: 1, status: 'Rejected', faculty_remark: 'Request must be made at least 24 hours in advance.', created_at: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000) }
  ]
};

// Initialize connection pool
function getPool() {
  if (useFallback) return null;
  if (pool) return pool;

  try {
    pool = mysql.createPool({
      host: DB_HOST,
      port: Number(DB_PORT),
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    return pool;
  } catch (err) {
    console.warn('MySQL Connection Pool initialization failed, falling back to In-Memory store:', err.message);
    useFallback = true;
    return null;
  }
}

// Intercept queries and route them to In-Memory representation
function executeMockQuery(sql, params = []) {
  const query = sql.trim().replace(/\s+/g, ' ');
  const normalizedSql = query.toLowerCase();

  // Helper: map a student_id to student details
  const enrichLeave = (leave) => {
    const student = mockStore.students.find(s => s.id === leave.student_id);
    return {
      ...leave,
      student_name: student ? student.name : 'Unknown Student',
      roll_number: student ? student.roll_number : '',
      department: student ? student.department : ''
    };
  };

  // 1. Authentication queries
  if (normalizedSql.startsWith('select * from students where email = ?')) {
    const user = mockStore.students.find(s => s.email.toLowerCase() === params[0].toLowerCase());
    return [user ? [user] : []];
  }
  if (normalizedSql.startsWith('select * from faculty where email = ?')) {
    const user = mockStore.faculty.find(f => f.email.toLowerCase() === params[0].toLowerCase());
    return [user ? [user] : []];
  }
  if (normalizedSql.startsWith('select * from admins where email = ?')) {
    const user = mockStore.admins.find(a => a.email.toLowerCase() === params[0].toLowerCase());
    return [user ? [user] : []];
  }

  // 2. Register query
  if (normalizedSql.startsWith('insert into students')) {
    // INSERT INTO students (name, roll_number, email, password, department, phone) VALUES (?, ?, ?, ?, ?, ?)
    const id = mockStore.students.length + 1;
    const newStudent = {
      id,
      name: params[0],
      roll_number: params[1],
      email: params[2],
      password: params[3],
      department: params[4],
      phone: params[5],
      created_at: new Date()
    };
    mockStore.students.push(newStudent);
    return [{ insertId: id }];
  }

  // 3. Stats Queries
  if (normalizedSql.includes('count(*)') || normalizedSql.includes('count(id)')) {
    if (normalizedSql.includes('from students')) {
      return [[{ count: mockStore.students.length }]];
    }
    if (normalizedSql.includes('from faculty')) {
      return [[{ count: mockStore.faculty.length }]];
    }
    if (normalizedSql.includes('from leaves')) {
      if (normalizedSql.includes("status = 'approved'")) {
        return [[{ count: mockStore.leaves.filter(l => l.status === 'Approved').length }]];
      }
      if (normalizedSql.includes("status = 'pending'")) {
        return [[{ count: mockStore.leaves.filter(l => l.status === 'Pending').length }]];
      }
      if (normalizedSql.includes("status = 'rejected'")) {
        return [[{ count: mockStore.leaves.filter(l => l.status === 'Rejected').length }]];
      }
      return [[{ count: mockStore.leaves.length }]];
    }
  }

  // 4. Fetch leaves
  if (normalizedSql.startsWith('select l.*, s.name as student_name')) {
    // Check if filtering by id (single detail fetch)
    if (normalizedSql.includes('where l.id = ?') || normalizedSql.includes('l.id = ?')) {
      const leave = mockStore.leaves.find(l => l.id === Number(params[0]));
      return [leave ? [enrichLeave(leave)] : []];
    }
    
    let results = mockStore.leaves.map(enrichLeave);

    // Filter by student_id
    if (normalizedSql.includes('student_id = ?') || normalizedSql.includes('l.student_id = ?')) {
      results = results.filter(l => l.student_id === Number(params[0]));
    }
    // Filter by pending status
    if (normalizedSql.includes("status = 'pending'")) {
      results = results.filter(l => l.status === 'Pending');
    }

    // Sort newest first
    results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return [results];
  }

  // 5. Submit leave
  if (normalizedSql.startsWith('insert into leaves')) {
    // INSERT INTO leaves (student_id, leave_type, reason, from_date, to_date, total_days) VALUES (?, ?, ?, ?, ?, ?)
    const id = mockStore.leaves.length + 1;
    const newLeave = {
      id,
      student_id: Number(params[0]),
      leave_type: params[1],
      reason: params[2],
      from_date: new Date(params[3]),
      to_date: new Date(params[4]),
      total_days: Number(params[5]),
      status: 'Pending',
      faculty_remark: null,
      created_at: new Date()
    };
    mockStore.leaves.push(newLeave);
    return [{ insertId: id }];
  }

  // 6. Update Leave Details (Student edit)
  if (normalizedSql.includes('update leaves set leave_type = ?')) {
    // UPDATE leaves SET leave_type = ?, reason = ?, from_date = ?, to_date = ?, total_days = ? WHERE id = ?
    const idx = mockStore.leaves.findIndex(l => l.id === Number(params[5]));
    if (idx !== -1) {
      mockStore.leaves[idx].leave_type = params[0];
      mockStore.leaves[idx].reason = params[1];
      mockStore.leaves[idx].from_date = new Date(params[2]);
      mockStore.leaves[idx].to_date = new Date(params[3]);
      mockStore.leaves[idx].total_days = Number(params[4]);
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  // 7. Approve / Reject Leave
  if (normalizedSql.includes('update leaves set status = ?')) {
    // UPDATE leaves SET status = ?, faculty_remark = ? WHERE id = ?
    const idx = mockStore.leaves.findIndex(l => l.id === Number(params[2]));
    if (idx !== -1) {
      mockStore.leaves[idx].status = params[0]; // 'Approved' or 'Rejected'
      mockStore.leaves[idx].faculty_remark = params[1];
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }

  // 8. Delete Leave
  if (normalizedSql.startsWith('delete from leaves')) {
    const prevLength = mockStore.leaves.length;
    mockStore.leaves = mockStore.leaves.filter(l => l.id !== Number(params[0]));
    return [{ affectedRows: prevLength - mockStore.leaves.length }];
  }

  // 9. Admin operations - Students
  if (normalizedSql.startsWith('select * from students')) {
    return [mockStore.students];
  }
  if (normalizedSql.startsWith('update students set')) {
    // UPDATE students SET name = ?, roll_number = ?, email = ?, department = ?, phone = ? WHERE id = ?
    const idx = mockStore.students.findIndex(s => s.id === Number(params[5]));
    if (idx !== -1) {
      mockStore.students[idx].name = params[0];
      mockStore.students[idx].roll_number = params[1];
      mockStore.students[idx].email = params[2];
      mockStore.students[idx].department = params[3];
      mockStore.students[idx].phone = params[4];
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }
  if (normalizedSql.startsWith('delete from students')) {
    const prevLength = mockStore.students.length;
    mockStore.students = mockStore.students.filter(s => s.id !== Number(params[0]));
    return [{ affectedRows: prevLength - mockStore.students.length }];
  }

  // 10. Admin operations - Faculty
  if (normalizedSql.startsWith('select * from faculty')) {
    return [mockStore.faculty];
  }
  if (normalizedSql.startsWith('insert into faculty')) {
    // INSERT INTO faculty (name, email, password, department, phone) VALUES (?, ?, ?, ?, ?)
    const id = mockStore.faculty.length + 1;
    const newFac = {
      id,
      name: params[0],
      email: params[1],
      password: params[2],
      department: params[3],
      phone: params[4],
      created_at: new Date()
    };
    mockStore.faculty.push(newFac);
    return [{ insertId: id }];
  }
  if (normalizedSql.startsWith('update faculty set')) {
    // UPDATE faculty SET name = ?, email = ?, department = ?, phone = ? WHERE id = ?
    const idx = mockStore.faculty.findIndex(f => f.id === Number(params[4]));
    if (idx !== -1) {
      mockStore.faculty[idx].name = params[0];
      mockStore.faculty[idx].email = params[1];
      mockStore.faculty[idx].department = params[2];
      mockStore.faculty[idx].phone = params[3];
      return [{ affectedRows: 1 }];
    }
    return [{ affectedRows: 0 }];
  }
  if (normalizedSql.startsWith('delete from faculty')) {
    const prevLength = mockStore.faculty.length;
    mockStore.faculty = mockStore.faculty.filter(f => f.id !== Number(params[0]));
    return [{ affectedRows: prevLength - mockStore.faculty.length }];
  }

  // Default catch-all for other select queries
  return [[]];
}

async function query(sql, params = []) {
  if (useFallback) {
    return executeMockQuery(sql, params);
  }

  const activePool = getPool();
  if (!activePool) {
    console.warn('No active MySQL pool. Using in-memory fallback.');
    useFallback = true;
    return executeMockQuery(sql, params);
  }

  try {
    const [rows] = await activePool.execute(sql, params);
    return [rows];
  } catch (err) {
    // If it's a connection-level error, switch to fallback
    if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.warn(`Database connection lost or failed (${err.code}). Switching to in-memory fallback.`);
      useFallback = true;
      return executeMockQuery(sql, params);
    }
    // For other queries (e.g. syntax error or missing table), throw the error so it can be handled
    throw err;
  }
}

module.exports = {
  query,
  getPool,
  isFallback: () => useFallback
};
