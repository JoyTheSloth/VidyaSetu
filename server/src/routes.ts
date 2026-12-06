import { Router, Request, Response } from 'express';
import { dbStore } from './store.js';

export const apiRouter = Router();

// Health check (§4.1 / §8)
apiRouter.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'vidyasetu-api',
    version: '1.0.0',
    school: 'Bhaktivedanta Gurukula and International School (BHIMS)',
    academicYear: '2026-27'
  });
});

// Auth endpoints (§4.3)
apiRouter.post('/auth/login', (req: Request, res: Response) => {
  const { email, password, role } = req.body;
  
  // Demo lookup by role or email
  let user = dbStore.users.find(u => u.email === email);
  if (!user && role) {
    user = dbStore.users.find(u => u.role.toLowerCase() === String(role).toLowerCase());
  }
  if (!user) {
    user = dbStore.users[0]; // fallback to admin for testing
  }

  res.json({
    success: true,
    token: 'jwt_mock_token_vidyasetu_' + user.id,
    user
  });
});

apiRouter.get('/auth/me', (req: Request, res: Response) => {
  res.json({ success: true, user: dbStore.users[0] });
});

// Students endpoints (§4.3)
apiRouter.get('/students', (req: Request, res: Response) => {
  res.json({ success: true, count: dbStore.students.length, data: dbStore.students });
});

apiRouter.get('/students/:id', (req: Request, res: Response) => {
  const student = dbStore.students.find(s => s.id === req.params.id);
  if (!student) return res.status(404).json({ success: false, error: 'Student not found' });
  res.json({ success: true, data: student });
});

apiRouter.post('/students', (req: Request, res: Response) => {
  const newStudent = {
    id: `s${dbStore.students.length + 1}`,
    admissionNo: `BHIMS-2026-${String(dbStore.students.length + 1).padStart(3, '0')}`,
    firstName: req.body.firstName || 'New',
    lastName: req.body.lastName || 'Student',
    gender: req.body.gender || 'Other',
    class: req.body.class || 'Class IX',
    section: req.body.section || 'A',
    rollNo: req.body.rollNo || dbStore.students.length + 1,
    guardianName: req.body.guardianName || 'Guardian',
    guardianPhone: req.body.guardianPhone || '+91 98000 00000',
    status: 'ACTIVE' as const
  };
  dbStore.students.push(newStudent);
  res.status(201).json({ success: true, data: newStudent });
});

// Teachers endpoints (§4.3)
apiRouter.get('/teachers', (req: Request, res: Response) => {
  res.json({ success: true, count: dbStore.teachers.length, data: dbStore.teachers });
});

// Fee Installments & Payment (§6.2)
apiRouter.get('/fees/installments', (req: Request, res: Response) => {
  const { type } = req.query;
  let items = dbStore.feeInstallments;
  if (type) {
    items = items.filter(i => i.type.toLowerCase() === String(type).toLowerCase());
  }
  res.json({ success: true, count: items.length, data: items });
});

apiRouter.post('/fees/pay', (req: Request, res: Response) => {
  const { installmentIds, paymentMode } = req.body;
  if (!installmentIds || !Array.isArray(installmentIds) || installmentIds.length === 0) {
    return res.status(400).json({ success: false, error: 'installmentIds array is required' });
  }

  const result = dbStore.recordFeePayment(installmentIds, paymentMode || 'UPI');
  res.json({
    success: true,
    message: 'Payment recorded in append-only ledger successfully',
    receipts: result.receipts,
    updatedInstallments: dbStore.feeInstallments
  });
});

// Attendance endpoints (§5.1)
apiRouter.get('/attendance/monthly', (req: Request, res: Response) => {
  const month = parseInt(req.query.month as string) || 10; // Oct
  const year = parseInt(req.query.year as string) || 2026;
  const daysInMonth = new Date(year, month, 0).getDate();

  // Generate realistic monthly calendar days
  const calendarDays = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(year, month - 1, d);
    const dayOfWeek = dateObj.getDay();
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    if (dayOfWeek === 0) {
      calendarDays.push({ day: d, date: dateStr, status: 'WEEKEND', label: 'Sun' });
    } else if (d === 2 || d === 20) {
      calendarDays.push({ day: d, date: dateStr, status: 'HOLIDAY', label: 'Holiday' });
    } else if (d === 8 || d === 23) {
      calendarDays.push({ day: d, date: dateStr, status: 'ABSENT', label: 'Absent' });
    } else if (d === 16) {
      calendarDays.push({ day: d, date: dateStr, status: 'LEAVE', label: 'Leave' });
    } else {
      calendarDays.push({ day: d, date: dateStr, status: 'PRESENT', label: 'Present' });
    }
  }

  res.json({
    success: true,
    month,
    year,
    studentId: req.query.studentId || 's1',
    summary: {
      workingDays: 24,
      present: 21,
      absent: 2,
      leave: 1,
      percentage: '87.5%'
    },
    days: calendarDays
  });
});

// Transport & Van Tracking (§6.4)
apiRouter.get('/transport/telemetry', (req: Request, res: Response) => {
  // Simulate slight GPS drift for live feeling
  const telemetry = {
    ...dbStore.transportTelemetry,
    lastUpdated: new Date().toISOString(),
    speedKmh: Math.floor(25 + Math.random() * 8)
  };
  res.json({ success: true, data: telemetry });
});

apiRouter.post('/transport/verify-safepick', (req: Request, res: Response) => {
  const { passCode } = req.body;
  if (passCode === dbStore.safePickVerification.passCode || passCode === 'SAFE-2026-9A') {
    res.json({
      success: true,
      verified: true,
      message: 'Gate Pass Verified',
      data: dbStore.safePickVerification
    });
  } else {
    res.status(400).json({ success: false, verified: false, error: 'Invalid or expired pass code' });
  }
});

