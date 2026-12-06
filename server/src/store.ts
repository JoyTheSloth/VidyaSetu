import { User, Student, Teacher, AttendanceRecord, FeeInstallment, TransportTelemetry, SafePickVerification } from './types.js';

export class DataStore {
  users: User[] = [
    {
      id: 'usr-admin-1',
      displayName: 'Sanjay Sharma',
      email: 'admin@bhims.edu.in',
      phone: '+91 98765 43210',
      role: 'ADMIN',
      isActive: true,
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80'
    },
    {
      id: 'usr-teacher-1',
      displayName: 'Anita Desai',
      email: 'anita.desai@bhims.edu.in',
      phone: '+91 98765 43211',
      role: 'TEACHER',
      isActive: true,
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop&q=80'
    },
    {
      id: 'usr-student-1',
      displayName: 'Aarav Sharma',
      email: 'aarav.sharma@bhims.edu.in',
      phone: '+91 98765 43212',
      role: 'STUDENT',
      isActive: true,
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80'
    }
  ];

  students: Student[] = [
    {
      id: 's1',
      userId: 'usr-student-1',
      admissionNo: 'BHIMS-2024-001',
      firstName: 'Aarav',
      lastName: 'Sharma',
      gender: 'Male',
      class: 'Class IX',
      section: 'A',
      rollNo: 1,
      guardianName: 'Rajesh Sharma',
      guardianPhone: '+91 98123 45678',
      guardianEmail: 'rajesh.sharma@gmail.com',
      status: 'ACTIVE',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80'
    },
    {
      id: 's2',
      admissionNo: 'BHIMS-2024-002',
      firstName: 'Ananya',
      lastName: 'Verma',
      gender: 'Female',
      class: 'Class IX',
      section: 'A',
      rollNo: 2,
      guardianName: 'Sunil Verma',
      guardianPhone: '+91 98123 45679',
      guardianEmail: 'sunil.verma@gmail.com',
      status: 'ACTIVE',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80'
    },
    {
      id: 's3',
      admissionNo: 'BHIMS-2024-003',
      firstName: 'Rohan',
      lastName: 'Mehta',
      gender: 'Male',
      class: 'Class IX',
      section: 'B',
      rollNo: 1,
      guardianName: 'Prakash Mehta',
      guardianPhone: '+91 98123 45680',
      guardianEmail: 'prakash.mehta@gmail.com',
      status: 'ACTIVE',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80'
    }
  ];

  teachers: Teacher[] = [
    {
      id: 't1',
      userId: 'usr-teacher-1',
      employeeNo: 'EMP-0101',
      name: 'Anita Desai',
      department: 'Mathematics',
      designation: 'Senior PGT Mathematics',
      email: 'anita.desai@bhims.edu.in',
      phone: '+91 98765 43211',
      subjects: ['Mathematics', 'Advanced Calculus'],
      classes: ['Class IX-A', 'Class X-A']
    },
    {
      id: 't2',
      userId: 'usr-teacher-2',
      employeeNo: 'EMP-0102',
      name: 'Dr. Vikramaditya Rao',
      department: 'Science',
      designation: 'Head of Physics Department',
      email: 'vikram.rao@bhims.edu.in',
      phone: '+91 98765 43213',
      subjects: ['Physics', 'Applied Mechanics'],
      classes: ['Class IX-A', 'Class XI-A']
    }
  ];

  feeInstallments: FeeInstallment[] = [
    { id: 'inst-t1', type: 'Tuition', term: 'First Installment', amount: 10665, dueDate: '10 Apr 2026', status: 'PAID', paidOn: '08 Apr 2026', receiptNo: 'REC-2026-0481' },
    { id: 'inst-t2', type: 'Tuition', term: 'Second Installment', amount: 10665, dueDate: '10 Jul 2026', status: 'PAID', paidOn: '05 Jul 2026', receiptNo: 'REC-2026-1029' },
    { id: 'inst-t3', type: 'Tuition', term: 'Third Installment', amount: 10665, dueDate: '10 Oct 2026', status: 'UNPAID' },
    { id: 'inst-t4', type: 'Tuition', term: 'Fourth Installment', amount: 10665, dueDate: '10 Jan 2027', status: 'UNPAID' },
    { id: 'inst-h1', type: 'Hostel', term: 'Hostel Term 1', amount: 24500, dueDate: '15 Apr 2026', status: 'PAID', paidOn: '12 Apr 2026', receiptNo: 'REC-2026-H091' },
    { id: 'inst-h2', type: 'Hostel', term: 'Hostel Term 2', amount: 24500, dueDate: '15 Oct 2026', status: 'UNPAID' }
  ];

  transportTelemetry: TransportTelemetry = {
    vehicleId: 'veh-07',
    vehicleNo: 'MN-01-AB-1234',
    model: 'Force Traveller 26-Seater AC',
    driverName: 'Mr. N. Ibochou Singh',
    driverPhone: '+91 98621 00000',
    emergencyPhone: '+91 385 244 0000',
    currentLat: 24.8170,
    currentLng: 93.9368,
    speedKmh: 28,
    heading: 42,
    ignition: true,
    nextStopName: 'Kwakeithel Bazar',
    etaMinutes: 14,
    distanceAwayKm: 3.4,
    lastUpdated: new Date().toISOString()
  };

  safePickVerification: SafePickVerification = {
    passCode: 'SAFE-2026-9A',
    studentId: 's1',
    studentName: 'Aarav Sharma',
    guardianName: 'Rajesh Sharma',
    guardianPhone: '+91 98123 45678',
    issuedAt: '2026-11-13T08:00:00Z',
    expiresAt: '2026-11-13T18:00:00Z'
  };

  // Helper methods
  recordFeePayment(installmentIds: string[], paymentMode: string): { success: boolean; receipts: string[] } {
    const receipts: string[] = [];
    installmentIds.forEach(id => {
      const inst = this.feeInstallments.find(item => item.id === id);
      if (inst) {
        inst.status = 'PAID';
        inst.paidOn = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        inst.receiptNo = `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        receipts.push(inst.receiptNo);
      }
    });
    return { success: true, receipts };
  }
}

export const dbStore = new DataStore();

