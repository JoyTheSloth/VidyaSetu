export interface User {
  id: string;
  email?: string;
  phone?: string;
  displayName: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'TEACHER' | 'STUDENT' | 'CASHIER' | 'ADMISSIONS_CLERK';
  isActive: boolean;
  avatarUrl?: string;
}

export interface Student {
  id: string;
  userId?: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  gender: string;
  class: string;
  section: string;
  rollNo: number;
  guardianName: string;
  guardianPhone: string;
  guardianEmail?: string;
  status: 'ACTIVE' | 'ALUMNI' | 'STRUCK_OFF' | 'TRANSFERRED';
  avatarUrl?: string;
}

export interface Teacher {
  id: string;
  userId: string;
  employeeNo: string;
  name: string;
  department: string;
  designation: string;
  email: string;
  phone: string;
  subjects: string[];
  classes: string[];
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: 'PRESENT' | 'ABSENT' | 'LEAVE' | 'LATE';
  remarks?: string;
}

export interface FeeInstallment {
  id: string;
  type: 'Tuition' | 'Hostel';
  term: string; // e.g., "Quarter 1", "Quarter 2"
  amount: number;
  dueDate: string;
  status: 'PAID' | 'UNPAID' | 'PARTIAL';
  paidOn?: string;
  receiptNo?: string;
}

export interface TransportTelemetry {
  vehicleId: string;
  vehicleNo: string;
  model: string;
  driverName: string;
  driverPhone: string;
  emergencyPhone: string;
  currentLat: number;
  currentLng: number;
  speedKmh: number;
  heading: number;
  ignition: boolean;
  nextStopName: string;
  etaMinutes: number;
  distanceAwayKm: number;
  lastUpdated: string;
}

export interface SafePickVerification {
  passCode: string;
  studentId: string;
  studentName: string;
  guardianName: string;
  guardianPhone: string;
  issuedAt: string;
  expiresAt: string;
}

