import { School, User, Student, Teacher, AttendanceRecord, Homework, Exam, ExamResult, TimetableSlot, Announcement, StudyNote, PayrollRecord, StaffAttendanceRecord, LeaveApplication, Conversation } from './types';

export const INITIAL_SCHOOL: School = {
  id: 'sch_bhims_01',
  name: 'Bhaktivedanta Institute Mission Hr. Sec. School',
  code: 'BHIMS',
  tagline: 'अथातो ब्रह्म जिज्ञासा • EDUCATE • EMPOWER • EXCEL',
  academicYear: '2026-2027',
  contactEmail: 'admissions@bhaktivedanta.edu',
  phone: '+91 98765 43210',
  address: 'ISKCON Education Complex, Station Road, Mathura, UP – 281001',
  logoText: 'BHIMS',
};

export const DEMO_USERS: User[] = [
  {
    id: 'usr_admin',
    name: 'Dr. Rajesh Sharma',
    email: 'admin@bhaktivedanta.edu',
    role: 'ADMIN',
    avatarUrl: '/assets/principal_matthew.jpg',
    phone: '+91 98765 43210',
    schoolId: 'sch_bhims_01',
    details: { employeeId: 'EMP-ADM-01' }
  },
  {
    id: 'usr_teacher',
    name: 'Mrs. Sunita Mukherjee',
    email: 'teacher@bhaktivedanta.edu',
    role: 'TEACHER',
    avatarUrl: '/assets/teacher_sunita.jpg',
    phone: '+91 98301 24567',
    schoolId: 'sch_bhims_01',
    details: { 
      employeeId: 'TCH-101',
      subjects: ['Mathematics', 'Vedic Mathematics'],
      classId: 'Class 10-A',
      qualification: 'M.Sc. Pure Mathematics, B.Ed (Gold Medalist)',
      cabin: 'Faculty Block B, Room 204',
      bio: 'Senior Faculty & Class 10-A Mentor with 14+ years of teaching excellence, national mathematics olympiad mentoring, and Vedic mathematics research.'
    }
  },
  {
    id: 'usr_student',
    name: 'Anoop Awasthi',
    email: 'anoop.awasthi@bhaktivedanta.edu',
    role: 'STUDENT',
    avatarUrl: '/assets/anoop_avatar.jpg',
    phone: '+91 94520 88210',
    schoolId: 'sch_bhims_01',
    details: {
      admissionNo: 'ADM-2026-001',
      classId: '10',
      section: 'A',
      rollNo: 1
    }
  }
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'std_01',
    admissionNo: 'ADM-2026-001',
    name: 'Anoop Awasthi',
    gender: 'Male',
    class: '10',
    section: 'A',
    rollNo: 1,
    guardianName: 'Dinesh Awasthi',
    guardianPhone: '+91 98201 11221',
    status: 'Active',
    attendanceRate: 98,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_02',
    admissionNo: 'ADM-2026-002',
    name: 'Aarav Patel',
    gender: 'Male',
    class: '10',
    section: 'A',
    rollNo: 2,
    guardianName: 'Vikas Patel',
    guardianPhone: '+91 98201 11223',
    status: 'Active',
    attendanceRate: 94,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_03',
    admissionNo: 'ADM-2026-003',
    name: 'Ananya Sen',
    gender: 'Female',
    class: '10',
    section: 'A',
    rollNo: 3,
    guardianName: 'Debabrata Sen',
    guardianPhone: '+91 98310 99887',
    status: 'Active',
    attendanceRate: 97,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_04',
    admissionNo: 'ADM-2026-004',
    name: 'Rohan Deshmukh',
    gender: 'Male',
    class: '10',
    section: 'A',
    rollNo: 4,
    guardianName: 'Suresh Deshmukh',
    guardianPhone: '+91 97664 55443',
    status: 'Active',
    attendanceRate: 89,
    feeStatus: 'Partial',
    totalFee: 48000,
    paidFee: 32000
  },
  {
    id: 'std_05',
    admissionNo: 'ADM-2026-005',
    name: 'Pooja Iyer',
    gender: 'Female',
    class: '10',
    section: 'A',
    rollNo: 5,
    guardianName: 'Karthik Iyer',
    guardianPhone: '+91 94440 22334',
    status: 'Active',
    attendanceRate: 96,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_06',
    admissionNo: 'ADM-2026-006',
    name: 'Kabir Verma',
    gender: 'Male',
    class: '10',
    section: 'A',
    rollNo: 6,
    guardianName: 'Manish Verma',
    guardianPhone: '+91 98110 44556',
    status: 'Active',
    attendanceRate: 92,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_07',
    admissionNo: 'ADM-2026-007',
    name: 'Ishaan Trivedi',
    gender: 'Male',
    class: '10',
    section: 'A',
    rollNo: 7,
    guardianName: 'Radhavallabh Trivedi',
    guardianPhone: '+91 98290 33445',
    status: 'Active',
    attendanceRate: 95,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_08',
    admissionNo: 'ADM-2026-008',
    name: 'Diya Namboodiri',
    gender: 'Female',
    class: '10',
    section: 'A',
    rollNo: 8,
    guardianName: 'Parameswaran Namboodiri',
    guardianPhone: '+91 94471 88990',
    status: 'Active',
    attendanceRate: 99,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_09',
    admissionNo: 'ADM-2026-009',
    name: 'Shaurya Pratap Singh',
    gender: 'Male',
    class: '10',
    section: 'B',
    rollNo: 9,
    guardianName: 'Kunwar Ranvijay Singh',
    guardianPhone: '+91 97120 44551',
    status: 'Active',
    attendanceRate: 91,
    feeStatus: 'Pending',
    totalFee: 48000,
    paidFee: 16000
  },
  {
    id: 'std_10',
    admissionNo: 'ADM-2026-010',
    name: 'Meera Chaitanya',
    gender: 'Female',
    class: '10',
    section: 'B',
    rollNo: 10,
    guardianName: 'Gopinath Das',
    guardianPhone: '+91 98401 55662',
    status: 'Active',
    attendanceRate: 98,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_11',
    admissionNo: 'ADM-2026-011',
    name: 'Aditya Bhattacharya',
    gender: 'Male',
    class: '10',
    section: 'B',
    rollNo: 11,
    guardianName: 'Subir Bhattacharya',
    guardianPhone: '+91 98315 22334',
    status: 'Active',
    attendanceRate: 93,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_12',
    admissionNo: 'ADM-2026-012',
    name: 'Suhani Kulkarni',
    gender: 'Female',
    class: '10',
    section: 'B',
    rollNo: 12,
    guardianName: 'Prashant Kulkarni',
    guardianPhone: '+91 98220 77889',
    status: 'Active',
    attendanceRate: 96,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_13',
    admissionNo: 'ADM-2026-013',
    name: 'Devanshu Joshi',
    gender: 'Male',
    class: '10',
    section: 'B',
    rollNo: 13,
    guardianName: 'Bhanupratap Joshi',
    guardianPhone: '+91 98790 11224',
    status: 'Active',
    attendanceRate: 88,
    feeStatus: 'Partial',
    totalFee: 48000,
    paidFee: 24000
  },
  {
    id: 'std_14',
    admissionNo: 'ADM-2026-014',
    name: 'Nandini Raghavan',
    gender: 'Female',
    class: '10',
    section: 'B',
    rollNo: 14,
    guardianName: 'Sundar Raghavan',
    guardianPhone: '+91 98410 44557',
    status: 'Active',
    attendanceRate: 95,
    feeStatus: 'Paid',
    totalFee: 48000,
    paidFee: 48000
  },
  {
    id: 'std_15',
    admissionNo: 'ADM-2026-015',
    name: 'Madhavendra Puri',
    gender: 'Male',
    class: '11',
    section: 'Science',
    rollNo: 1,
    guardianName: 'Damodar Das',
    guardianPhone: '+91 99100 22335',
    status: 'Active',
    attendanceRate: 97,
    feeStatus: 'Paid',
    totalFee: 54000,
    paidFee: 54000
  },
  {
    id: 'std_16',
    admissionNo: 'ADM-2026-016',
    name: 'Kavya Swaminathan',
    gender: 'Female',
    class: '11',
    section: 'Science',
    rollNo: 2,
    guardianName: 'Venkat Swaminathan',
    guardianPhone: '+91 98408 99001',
    status: 'Active',
    attendanceRate: 98,
    feeStatus: 'Paid',
    totalFee: 54000,
    paidFee: 54000
  },
  {
    id: 'std_17',
    admissionNo: 'ADM-2026-017',
    name: 'Tejasvi Malhotra',
    gender: 'Male',
    class: '11',
    section: 'Science',
    rollNo: 3,
    guardianName: 'Alok Malhotra',
    guardianPhone: '+91 98105 66778',
    status: 'Active',
    attendanceRate: 90,
    feeStatus: 'Partial',
    totalFee: 54000,
    paidFee: 36000
  },
  {
    id: 'std_18',
    admissionNo: 'ADM-2026-018',
    name: 'Radhika Goswami',
    gender: 'Female',
    class: '11',
    section: 'Science',
    rollNo: 4,
    guardianName: 'Sanatan Goswami',
    guardianPhone: '+91 98205 33441',
    status: 'Active',
    attendanceRate: 99,
    feeStatus: 'Paid',
    totalFee: 54000,
    paidFee: 54000
  },
  {
    id: 'std_19',
    admissionNo: 'ADM-2026-019',
    name: 'Tanmay Saxena',
    gender: 'Male',
    class: '11',
    section: 'Commerce',
    rollNo: 5,
    guardianName: 'Rajeev Saxena',
    guardianPhone: '+91 98390 12344',
    status: 'Active',
    attendanceRate: 92,
    feeStatus: 'Paid',
    totalFee: 52000,
    paidFee: 52000
  },
  {
    id: 'std_20',
    admissionNo: 'ADM-2026-020',
    name: 'Bhakti Shastri',
    gender: 'Female',
    class: '11',
    section: 'Commerce',
    rollNo: 6,
    guardianName: 'Jagannath Shastri',
    guardianPhone: '+91 98260 77881',
    status: 'Active',
    attendanceRate: 96,
    feeStatus: 'Paid',
    totalFee: 52000,
    paidFee: 52000
  },
  {
    id: 'std_21',
    admissionNo: 'ADM-2026-021',
    name: 'Yuvraj Rathore',
    gender: 'Male',
    class: '9',
    section: 'A',
    rollNo: 1,
    guardianName: 'Mahendra Rathore',
    guardianPhone: '+91 98291 55667',
    status: 'Active',
    attendanceRate: 94,
    feeStatus: 'Paid',
    totalFee: 44000,
    paidFee: 44000
  },
  {
    id: 'std_22',
    admissionNo: 'ADM-2026-022',
    name: 'Gayatri Mahapatra',
    gender: 'Female',
    class: '9',
    section: 'A',
    rollNo: 2,
    guardianName: 'Biswajit Mahapatra',
    guardianPhone: '+91 94370 22339',
    status: 'Active',
    attendanceRate: 97,
    feeStatus: 'Paid',
    totalFee: 44000,
    paidFee: 44000
  },
  {
    id: 'std_23',
    admissionNo: 'ADM-2026-023',
    name: 'Pranav Acharya',
    gender: 'Male',
    class: '9',
    section: 'A',
    rollNo: 3,
    guardianName: 'Mukunda Acharya',
    guardianPhone: '+91 98800 66772',
    status: 'Active',
    attendanceRate: 93,
    feeStatus: 'Partial',
    totalFee: 44000,
    paidFee: 22000
  },
  {
    id: 'std_24',
    admissionNo: 'ADM-2026-024',
    name: 'Shreya Banerjee',
    gender: 'Female',
    class: '9',
    section: 'A',
    rollNo: 4,
    guardianName: 'Sourav Banerjee',
    guardianPhone: '+91 98302 88991',
    status: 'Active',
    attendanceRate: 96,
    feeStatus: 'Paid',
    totalFee: 44000,
    paidFee: 44000
  },
  {
    id: 'std_25',
    admissionNo: 'ADM-2026-025',
    name: 'Chirag Somani',
    gender: 'Male',
    class: '9',
    section: 'B',
    rollNo: 5,
    guardianName: 'Girish Somani',
    guardianPhone: '+91 98250 44553',
    status: 'Active',
    attendanceRate: 89,
    feeStatus: 'Pending',
    totalFee: 44000,
    paidFee: 14000
  },
  {
    id: 'std_26',
    admissionNo: 'ADM-2026-026',
    name: 'Anwita Vashistha',
    gender: 'Female',
    class: '9',
    section: 'B',
    rollNo: 6,
    guardianName: 'Hemant Vashistha',
    guardianPhone: '+91 98180 12347',
    status: 'Active',
    attendanceRate: 98,
    feeStatus: 'Paid',
    totalFee: 44000,
    paidFee: 44000
  },
  {
    id: 'std_27',
    admissionNo: 'ADM-2026-027',
    name: 'Keshav Poddar',
    gender: 'Male',
    class: '12',
    section: 'Science',
    rollNo: 1,
    guardianName: 'Narayan Poddar',
    guardianPhone: '+91 98311 33446',
    status: 'Active',
    attendanceRate: 97,
    feeStatus: 'Paid',
    totalFee: 56000,
    paidFee: 56000
  },
  {
    id: 'std_28',
    admissionNo: 'ADM-2026-028',
    name: 'Janhavi Kasyap',
    gender: 'Female',
    class: '12',
    section: 'Science',
    rollNo: 2,
    guardianName: 'Rameshwar Kasyap',
    guardianPhone: '+91 94150 77884',
    status: 'Active',
    attendanceRate: 96,
    feeStatus: 'Paid',
    totalFee: 56000,
    paidFee: 56000
  },
  {
    id: 'std_29',
    admissionNo: 'ADM-2026-029',
    name: 'Dhruv Pandey',
    gender: 'Male',
    class: '12',
    section: 'Commerce',
    rollNo: 3,
    guardianName: 'Tribhuvan Pandey',
    guardianPhone: '+91 94500 55668',
    status: 'Active',
    attendanceRate: 91,
    feeStatus: 'Paid',
    totalFee: 54000,
    paidFee: 54000
  },
  {
    id: 'std_30',
    admissionNo: 'ADM-2026-030',
    name: 'Maitreyi Dixit',
    gender: 'Female',
    class: '12',
    section: 'Commerce',
    rollNo: 4,
    guardianName: 'Sridhar Dixit',
    guardianPhone: '+91 98455 12349',
    status: 'Active',
    attendanceRate: 98,
    feeStatus: 'Paid',
    totalFee: 54000,
    paidFee: 54000
  }
];

export const INITIAL_TEACHERS: Teacher[] = [
  {
    id: 'tch_01',
    employeeId: 'TCH-101',
    name: 'Mrs. Sunita Mukherjee',
    email: 'sunita.m@bhaktivedanta.edu',
    phone: '+91 98300 12345',
    designation: 'Senior PGT Mathematics & Head of Department',
    classesAssigned: [
      { class: '10', section: 'A', subject: 'Mathematics' },
      { class: '10', section: 'B', subject: 'Mathematics' },
      { class: '12', section: 'Science', subject: 'Applied Mathematics' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_02',
    employeeId: 'TCH-102',
    name: 'Dr. Arvind Roy',
    email: 'arvind.roy@bhaktivedanta.edu',
    phone: '+91 98305 67890',
    designation: 'PGT Physics & Atal Tinkering Lab Director',
    classesAssigned: [
      { class: '10', section: 'A', subject: 'Physics' },
      { class: '11', section: 'Science', subject: 'Physics' },
      { class: '12', section: 'Science', subject: 'Physics' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_03',
    employeeId: 'TCH-103',
    name: 'Ms. Priya Nambiar',
    email: 'priya.n@bhaktivedanta.edu',
    phone: '+91 98450 78901',
    designation: 'PGT English Literature & Debate In-Charge',
    classesAssigned: [
      { class: '10', section: 'A', subject: 'English' },
      { class: '10', section: 'B', subject: 'English' },
      { class: '11', section: 'Science', subject: 'English Core' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_04',
    employeeId: 'TCH-104',
    name: 'Acharya Damodar Das',
    email: 'damodar.das@bhaktivedanta.edu',
    phone: '+91 98101 23456',
    designation: 'Senior Professor of Sanskrit & Vedic Philosophy',
    classesAssigned: [
      { class: '9', section: 'A', subject: 'Sanskrit' },
      { class: '10', section: 'A', subject: 'Sanskrit' },
      { class: '11', section: 'Commerce', subject: 'Vedic Epistemology' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_05',
    employeeId: 'TCH-105',
    name: 'Dr. Meenakshi Sundaram',
    email: 'meenakshi.s@bhaktivedanta.edu',
    phone: '+91 98412 34567',
    designation: 'PGT Chemistry & Biotechnology Specialist',
    classesAssigned: [
      { class: '10', section: 'A', subject: 'Chemistry' },
      { class: '11', section: 'Science', subject: 'Chemistry' },
      { class: '12', section: 'Science', subject: 'Biochemistry' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_06',
    employeeId: 'TCH-106',
    name: 'Mr. Raghavendra Rao',
    email: 'raghavendra.r@bhaktivedanta.edu',
    phone: '+91 98801 45678',
    designation: 'PGT Computer Science & AI Curriculum Lead',
    classesAssigned: [
      { class: '9', section: 'A', subject: 'AI & Robotics' },
      { class: '10', section: 'A', subject: 'Computer Applications' },
      { class: '12', section: 'Science', subject: 'Computer Science (Python)' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_07',
    employeeId: 'TCH-107',
    name: 'Mrs. Anupama Deshpande',
    email: 'anupama.d@bhaktivedanta.edu',
    phone: '+91 98223 56789',
    designation: 'PGT Accountancy & Business Economics',
    classesAssigned: [
      { class: '11', section: 'Commerce', subject: 'Accountancy' },
      { class: '12', section: 'Commerce', subject: 'Business Studies' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_08',
    employeeId: 'TCH-108',
    name: 'Coach Vikram Rathore',
    email: 'vikram.r@bhaktivedanta.edu',
    phone: '+91 98292 67890',
    designation: 'Head of Physical Education & Athletics Coach',
    classesAssigned: [
      { class: '9', section: 'A', subject: 'Physical Education' },
      { class: '10', section: 'A', subject: 'Track & Field' },
      { class: '11', section: 'Science', subject: 'Physical Education' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_09',
    employeeId: 'TCH-109',
    name: 'Smt. Kalyani Devi',
    email: 'kalyani.devi@bhaktivedanta.edu',
    phone: '+91 98312 78901',
    designation: 'Senior Faculty for Classical Arts & Music',
    classesAssigned: [
      { class: '9', section: 'A', subject: 'Indian Classical Music' },
      { class: '10', section: 'A', subject: 'Cultural Arts' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_10',
    employeeId: 'TCH-110',
    name: 'Mr. Hemant Chaturvedi',
    email: 'hemant.c@bhaktivedanta.edu',
    phone: '+91 94501 89012',
    designation: 'TGT Social Sciences & Indian Heritage Studies',
    classesAssigned: [
      { class: '9', section: 'A', subject: 'History & Civics' },
      { class: '9', section: 'B', subject: 'Geography' },
      { class: '10', section: 'A', subject: 'Social Science' }
    ],
    status: 'Active',
    employeeType: 'Teaching'
  },
  {
    id: 'tch_11',
    employeeId: 'NTS-201',
    name: 'Mr. Sunil Kumar',
    email: 'sunil.k@bhaktivedanta.edu',
    phone: '+91 98100 55001',
    designation: 'School Accountant',
    classesAssigned: [],
    status: 'Active',
    employeeType: 'Non-Teaching',
    department: 'Administration',
    basicSalary: 38000,
    allowances: 6000
  },
  {
    id: 'tch_12',
    employeeId: 'NTS-202',
    name: 'Mrs. Rehana Begum',
    email: 'rehana.b@bhaktivedanta.edu',
    phone: '+91 98100 55002',
    designation: 'Head Librarian',
    classesAssigned: [],
    status: 'Active',
    employeeType: 'Non-Teaching',
    department: 'Library',
    basicSalary: 34000,
    allowances: 5000
  },
  {
    id: 'tch_13',
    employeeId: 'NTS-203',
    name: 'Mr. Ramesh Yadav',
    email: 'ramesh.y@bhaktivedanta.edu',
    phone: '+91 98100 55003',
    designation: 'Lab Attendant',
    classesAssigned: [],
    status: 'Active',
    employeeType: 'Non-Teaching',
    department: 'Laboratory',
    basicSalary: 22000,
    allowances: 3000
  },
  {
    id: 'tch_14',
    employeeId: 'NTS-204',
    name: 'Mrs. Sushila Devi',
    email: 'sushila.d@bhaktivedanta.edu',
    phone: '+91 98100 55004',
    designation: 'Administrative Office Assistant',
    classesAssigned: [],
    status: 'On Leave',
    employeeType: 'Non-Teaching',
    department: 'Administration',
    basicSalary: 26000,
    allowances: 4000
  }
];

/* ------------------------------------------------------------------ */
/* Attendance history                                                  */
/* Built once at load from a deterministic hash so the daily and       */
/* weekly registers always show the same realistic term data.          */
/* ------------------------------------------------------------------ */
const HISTORY_FROM = '2026-09-01';
const HISTORY_TO = '2026-10-24';
const DAY_MS = 86400000;

const dayNum = (s: string) => Math.floor(Date.parse(s + 'T00:00:00Z') / DAY_MS);
const dayStr = (n: number) => new Date(n * DAY_MS).toISOString().slice(0, 10);

function hashUnit(seed: string): number {
  let h = 2166462619 >>> 0;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  const x = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
  return ((x ^ (x >>> 13)) >>> 0) / 4294967296;
}

/* Monday–Saturday only: the school runs a six-day week. */
function schoolDays(from: string, to: string): string[] {
  const days: string[] = [];
  for (let n = dayNum(from); n <= dayNum(to); n++) {
    if ((n + 3) % 7 !== 6) days.push(dayStr(n)); // (n+3)%7 is the weekday index, Monday = 0; 6 = Sunday
  }
  return days;
}

const ABSENT_REMARKS = ['Medical Leave', 'Family Function', 'Not Feeling Well', 'Travelling Out of Station'];
const EXCUSED_REMARKS = ['Inter-School Competition', 'School Duty', 'Medical Check-up'];

function buildAttendanceHistory(students: Student[]): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  schoolDays(HISTORY_FROM, HISTORY_TO).forEach((date, di) => {
    students.forEach(s => {
      if (s.status !== 'Active') return;
      const presentP = Math.min(100, Math.max(50, s.attendanceRate)) / 100;
      const rest = 1 - presentP;
      const roll = hashUnit(`${s.id}|${date}`);
      let status: AttendanceRecord['status'];
      let remarks: string | undefined;
      if (roll < presentP) {
        status = 'Present';
      } else if (roll < presentP + rest * 0.55) {
        status = 'Absent';
        remarks = ABSENT_REMARKS[(di + s.rollNo) % ABSENT_REMARKS.length];
      } else if (roll < presentP + rest * 0.9) {
        status = 'Late';
      } else {
        status = 'Excused';
        remarks = EXCUSED_REMARKS[(di + s.rollNo) % EXCUSED_REMARKS.length];
      }
      records.push({
        id: `ath_${s.id}_${date}`,
        date,
        studentId: s.id,
        studentName: s.name,
        class: s.class,
        section: s.section,
        status,
        ...(remarks ? { remarks } : {}),
      });
    });
  });
  return records;
}

/* Hand-authored roll-call for 20 Oct 2026 wins over the generated history. */
const AUTHORED_ATTENDANCE: AttendanceRecord[] = [
  { id: 'att_01', date: '2026-10-20', studentId: 'std_01', studentName: 'Anoop Awasthi', class: '10', section: 'A', status: 'Present' },
  { id: 'att_02', date: '2026-10-20', studentId: 'std_02', studentName: 'Aarav Patel', class: '10', section: 'A', status: 'Present' },
  { id: 'att_03', date: '2026-10-20', studentId: 'std_03', studentName: 'Ananya Sen', class: '10', section: 'A', status: 'Present' },
  { id: 'att_04', date: '2026-10-20', studentId: 'std_04', studentName: 'Rohan Deshmukh', class: '10', section: 'A', status: 'Absent', remarks: 'Medical Leave' },
  { id: 'att_05', date: '2026-10-20', studentId: 'std_05', studentName: 'Pooja Iyer', class: '10', section: 'A', status: 'Present' },
  { id: 'att_06', date: '2026-10-20', studentId: 'std_06', studentName: 'Kabir Verma', class: '10', section: 'A', status: 'Present' },
  { id: 'att_07', date: '2026-10-20', studentId: 'std_07', studentName: 'Ishaan Trivedi', class: '10', section: 'A', status: 'Present' },
  { id: 'att_08', date: '2026-10-20', studentId: 'std_08', studentName: 'Diya Namboodiri', class: '10', section: 'A', status: 'Present' },
  { id: 'att_09', date: '2026-10-20', studentId: 'std_09', studentName: 'Shaurya Pratap Singh', class: '10', section: 'B', status: 'Present' },
  { id: 'att_10', date: '2026-10-20', studentId: 'std_10', studentName: 'Meera Chaitanya', class: '10', section: 'B', status: 'Present' },
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  ...buildAttendanceHistory(INITIAL_STUDENTS).filter(
    r => !AUTHORED_ATTENDANCE.some(a => a.studentId === r.studentId && a.date === r.date)
  ),
  ...AUTHORED_ATTENDANCE,
];

export const INITIAL_HOMEWORK: Homework[] = [
  {
    id: 'hw_01',
    title: 'Quadratic Equations & Polynomial Proofs',
    description: 'Solve questions 1 through 15 from Chapter 4 with complete graphical representations in homework ledger.',
    class: '10',
    section: 'A',
    subject: 'Mathematics',
    assignedBy: 'Mrs. Sunita Mukherjee',
    assignedDate: '2026-10-18',
    dueDate: '2026-10-22',
    submissionCount: 29,
    totalStudents: 30,
    status: 'Assigned'
  },
  {
    id: 'hw_02',
    title: 'Electromagnetic Induction & Lenz Law Simulation',
    description: 'Complete the Tinkering Lab simulation report illustrating magnetic flux variations in solenoid coils.',
    class: '10',
    section: 'A',
    subject: 'Physics',
    assignedBy: 'Dr. Arvind Roy',
    assignedDate: '2026-10-17',
    dueDate: '2026-10-23',
    submissionCount: 28,
    totalStudents: 30,
    status: 'Assigned'
  },
  {
    id: 'hw_03',
    title: 'Critical Essay: Harmony of Science & Vedanta',
    description: 'Compose a 400-word analytical essay evaluating Dr. T.D. Singh’s synthesis of scientific inquiry and Vedic metaphysics.',
    class: '10',
    section: 'A',
    subject: 'English & Philosophy',
    assignedBy: 'Ms. Priya Nambiar',
    assignedDate: '2026-10-14',
    dueDate: '2026-10-19',
    submissionCount: 30,
    totalStudents: 30,
    status: 'Graded'
  },
  {
    id: 'hw_04',
    title: 'Organic Chemistry: IUPAC Nomenclature Nomenclature Worksheet',
    description: 'Complete functional group classification worksheet for aliphatic and aromatic esters.',
    class: '11',
    section: 'Science',
    subject: 'Chemistry',
    assignedBy: 'Dr. Meenakshi Sundaram',
    assignedDate: '2026-10-19',
    dueDate: '2026-10-24',
    submissionCount: 22,
    totalStudents: 25,
    status: 'Assigned',
    attachmentName: 'IUPAC_Nomenclature_Worksheet_Ch5.pdf',
    attachmentSize: '1.8 MB',
    maxMarks: 30
  },
  {
    id: 'hw_05',
    title: 'Linear Equations & Integer Algebra Problem Set',
    description: 'Solve textbook exercises 4.1 to 4.3. Show step-by-step balance method derivations with complete working.',
    class: '7',
    section: 'A',
    subject: 'Mathematics',
    assignedBy: 'Mrs. Sunita Mukherjee',
    assignedDate: '2026-10-19',
    dueDate: '2026-10-24',
    submissionCount: 26,
    totalStudents: 28,
    status: 'Assigned',
    attachmentName: 'Class7_Maths_Linear_Equations_Unit4.pdf',
    attachmentSize: '1.2 MB',
    maxMarks: 25
  }
];

export const INITIAL_EXAMS: Exam[] = [
  {
    id: 'ex_01',
    name: 'Mid-Term Assessment 2026',
    academicYear: '2026-2027',
    term: 'Term 1',
    startDate: '2026-09-15',
    endDate: '2026-09-25',
    status: 'Published'
  },
  {
    id: 'ex_02',
    name: 'Pre-Board Examination Phase 1',
    academicYear: '2026-2027',
    term: 'Term 2',
    startDate: '2026-12-05',
    endDate: '2026-12-18',
    status: 'Published'
  }
];

export const INITIAL_RESULTS: ExamResult[] = [
  { id: 'res_01', examId: 'ex_01', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Mathematics', maxMarks: 100, marksObtained: 98, grade: 'A1', isPublished: true },
  { id: 'res_02', examId: 'ex_01', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Physics', maxMarks: 100, marksObtained: 95, grade: 'A1', isPublished: true },
  { id: 'res_03', examId: 'ex_01', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Chemistry', maxMarks: 100, marksObtained: 94, grade: 'A1', isPublished: true },
  { id: 'res_04', examId: 'ex_01', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'English', maxMarks: 100, marksObtained: 92, grade: 'A1', isPublished: true },
  { id: 'res_05', examId: 'ex_01', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Sanskrit', maxMarks: 100, marksObtained: 99, grade: 'A1', isPublished: true },
  { id: 'res_06', examId: 'ex_01', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Computer Applications', maxMarks: 100, marksObtained: 91, grade: 'A1', isPublished: true },
  { id: 'res_07', examId: 'ex_01', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Social Science', maxMarks: 100, marksObtained: 88, grade: 'A2', isPublished: true },
  { id: 'res_08', examId: 'ex_01', studentId: 'std_02', studentName: 'Aarav Patel', class: '10', subject: 'Mathematics', maxMarks: 100, marksObtained: 92, grade: 'A1', isPublished: true },
  { id: 'res_09', examId: 'ex_01', studentId: 'std_03', studentName: 'Ananya Sen', class: '10', subject: 'Mathematics', maxMarks: 100, marksObtained: 96, grade: 'A1', isPublished: true },
  { id: 'res_10', examId: 'ex_01', studentId: 'std_04', studentName: 'Rohan Deshmukh', class: '10', subject: 'Mathematics', maxMarks: 100, marksObtained: 78, grade: 'B1', isPublished: true },
  { id: 'res_11', examId: 'ex_01', studentId: 'std_05', studentName: 'Pooja Iyer', class: '10', subject: 'Mathematics', maxMarks: 100, marksObtained: 94, grade: 'A1', isPublished: true },
  { id: 'res_12', examId: 'ex_01', studentId: 'std_06', studentName: 'Kabir Verma', class: '10', subject: 'Mathematics', maxMarks: 100, marksObtained: 89, grade: 'A2', isPublished: true },
  { id: 'res_13', examId: 'ex_02', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Mathematics', maxMarks: 100, marksObtained: 95, grade: 'A1', isPublished: true },
  { id: 'res_14', examId: 'ex_02', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Physics', maxMarks: 100, marksObtained: 93, grade: 'A1', isPublished: true },
  { id: 'res_15', examId: 'ex_02', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Chemistry', maxMarks: 100, marksObtained: 90, grade: 'A1', isPublished: true },
  { id: 'res_16', examId: 'ex_02', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'English', maxMarks: 100, marksObtained: 94, grade: 'A1', isPublished: true },
  { id: 'res_17', examId: 'ex_02', studentId: 'usr_student', studentName: 'Anoop Awasthi', class: '10', subject: 'Sanskrit', maxMarks: 100, marksObtained: 97, grade: 'A1', isPublished: true }
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: 'tt_01', day: 'Monday', period: 1, startTime: '08:30 AM', endTime: '09:15 AM', class: '10', section: 'A', subject: 'Mathematics', teacherName: 'Mrs. Sunita Mukherjee', room: 'Room 201' },
  { id: 'tt_02', day: 'Monday', period: 2, startTime: '09:15 AM', endTime: '10:00 AM', class: '10', section: 'A', subject: 'Physics', teacherName: 'Dr. Arvind Roy', room: 'Physics Lab' },
  { id: 'tt_03', day: 'Monday', period: 3, startTime: '10:15 AM', endTime: '11:00 AM', class: '10', section: 'A', subject: 'English', teacherName: 'Ms. Priya Nambiar', room: 'Room 201' },
  { id: 'tt_04', day: 'Monday', period: 4, startTime: '11:00 AM', endTime: '11:45 AM', class: '10', section: 'A', subject: 'Chemistry', teacherName: 'Dr. Meenakshi Sundaram', room: 'Chem Lab' },
  { id: 'tt_05', day: 'Monday', period: 5, startTime: '12:00 PM', endTime: '12:45 PM', class: '10', section: 'A', subject: 'Social Science', teacherName: 'Mr. Hemant Chaturvedi', room: 'Room 201' },
  { id: 'tt_06', day: 'Monday', period: 6, startTime: '01:00 PM', endTime: '01:45 PM', class: '10', section: 'A', subject: 'Computer Applications', teacherName: 'Mr. Raghavendra Rao', room: 'Atal Tinkering Lab' },
  { id: 'tt_07', day: 'Tuesday', period: 1, startTime: '08:30 AM', endTime: '09:15 AM', class: '10', section: 'A', subject: 'Sanskrit & Heritage', teacherName: 'Acharya Damodar Das', room: 'Vedic Seminar Room' },
  { id: 'tt_08', day: 'Tuesday', period: 2, startTime: '09:15 AM', endTime: '10:00 AM', class: '10', section: 'A', subject: 'Mathematics', teacherName: 'Mrs. Sunita Mukherjee', room: 'Room 201' },
  { id: 'tt_09', day: 'Tuesday', period: 3, startTime: '10:15 AM', endTime: '11:00 AM', class: '10', section: 'A', subject: 'English', teacherName: 'Ms. Priya Nambiar', room: 'Room 201' },
  { id: 'tt_10', day: 'Tuesday', period: 4, startTime: '11:00 AM', endTime: '11:45 AM', class: '10', section: 'A', subject: 'Physics', teacherName: 'Dr. Arvind Roy', room: 'Physics Lab' },
  { id: 'tt_11', day: 'Wednesday', period: 1, startTime: '08:30 AM', endTime: '09:15 AM', class: '10', section: 'A', subject: 'AI & Robotics Lab', teacherName: 'Mr. Raghavendra Rao', room: 'Atal Tinkering Lab' },
  { id: 'tt_12', day: 'Wednesday', period: 2, startTime: '09:15 AM', endTime: '10:00 AM', class: '10', section: 'A', subject: 'Chemistry', teacherName: 'Dr. Meenakshi Sundaram', room: 'Chem Lab' },
  { id: 'tt_13', day: 'Wednesday', period: 3, startTime: '10:15 AM', endTime: '11:00 AM', class: '10', section: 'A', subject: 'Mathematics', teacherName: 'Mrs. Sunita Mukherjee', room: 'Room 201' },
  { id: 'tt_14', day: 'Wednesday', period: 4, startTime: '11:00 AM', endTime: '11:45 AM', class: '10', section: 'A', subject: 'Social Science', teacherName: 'Mr. Hemant Chaturvedi', room: 'Room 201' },
  { id: 'tt_15', day: 'Thursday', period: 1, startTime: '08:30 AM', endTime: '09:15 AM', class: '10', section: 'A', subject: 'English', teacherName: 'Ms. Priya Nambiar', room: 'Room 201' },
  { id: 'tt_16', day: 'Thursday', period: 2, startTime: '09:15 AM', endTime: '10:00 AM', class: '10', section: 'A', subject: 'Athletics & Yoga', teacherName: 'Coach Vikram Rathore', room: 'Sports Complex' },
  { id: 'tt_17', day: 'Thursday', period: 3, startTime: '10:15 AM', endTime: '11:00 AM', class: '10', section: 'A', subject: 'Physics', teacherName: 'Dr. Arvind Roy', room: 'Physics Lab' },
  { id: 'tt_18', day: 'Thursday', period: 4, startTime: '11:00 AM', endTime: '11:45 AM', class: '10', section: 'A', subject: 'Sanskrit & Heritage', teacherName: 'Acharya Damodar Das', room: 'Vedic Seminar Room' },
  { id: 'tt_19', day: 'Friday', period: 1, startTime: '08:30 AM', endTime: '09:15 AM', class: '10', section: 'A', subject: 'Mathematics', teacherName: 'Mrs. Sunita Mukherjee', room: 'Room 201' },
  { id: 'tt_20', day: 'Friday', period: 2, startTime: '09:15 AM', endTime: '10:00 AM', class: '10', section: 'A', subject: 'Chemistry', teacherName: 'Dr. Meenakshi Sundaram', room: 'Chem Lab' },
  { id: 'tt_21', day: 'Friday', period: 3, startTime: '10:15 AM', endTime: '11:00 AM', class: '10', section: 'A', subject: 'English', teacherName: 'Ms. Priya Nambiar', room: 'Room 201' },
  { id: 'tt_22', day: 'Friday', period: 4, startTime: '11:00 AM', endTime: '11:45 AM', class: '10', section: 'A', subject: 'Computer Applications', teacherName: 'Mr. Raghavendra Rao', room: 'Atal Tinkering Lab' },
  { id: 'tt_23', day: 'Saturday', period: 1, startTime: '08:30 AM', endTime: '09:15 AM', class: '10', section: 'A', subject: 'Cultural Arts', teacherName: 'Smt. Kalyani Devi', room: 'Music Room' },
  { id: 'tt_24', day: 'Saturday', period: 2, startTime: '09:15 AM', endTime: '10:00 AM', class: '10', section: 'A', subject: 'Social Science', teacherName: 'Mr. Hemant Chaturvedi', room: 'Room 201' },
  { id: 'tt_25', day: 'Monday', period: 1, startTime: '08:30 AM', endTime: '09:15 AM', class: '9', section: 'A', subject: 'Mathematics', teacherName: 'Mrs. Sunita Mukherjee', room: 'Room 105' },
  { id: 'tt_26', day: 'Monday', period: 2, startTime: '09:15 AM', endTime: '10:00 AM', class: '9', section: 'A', subject: 'Sanskrit', teacherName: 'Acharya Damodar Das', room: 'Vedic Seminar Room' },
  { id: 'tt_27', day: 'Tuesday', period: 1, startTime: '08:30 AM', endTime: '09:15 AM', class: '9', section: 'A', subject: 'Physics', teacherName: 'Dr. Arvind Roy', room: 'Physics Lab' },
  { id: 'tt_28', day: 'Wednesday', period: 1, startTime: '08:30 AM', endTime: '09:15 AM', class: '9', section: 'A', subject: 'History & Civics', teacherName: 'Mr. Hemant Chaturvedi', room: 'Room 105' },
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann_01',
    title: 'Parent-Teacher Meeting (PTM) for Term 1',
    category: 'Notice',
    content: 'The Term 1 PTM is scheduled for Saturday, 24th October 2026, between 09:00 AM to 01:00 PM. Parents are requested to adhere to their allotted slot times in Vidyasetu portal.',
    audience: 'All',
    publishedDate: '2026-10-18',
    author: 'Principal Office',
    isPinned: true
  },
  {
    id: 'ann_02',
    title: 'National CBSE Science Olympiad & AI Conclave Registrations',
    category: 'Event',
    content: 'Nominations are open for the upcoming National Science Olympiad and AI Innovation Conclave. Interested students from Class 8–12 should contact Dr. Arvind Roy.',
    audience: 'Students',
    publishedDate: '2026-10-17',
    author: 'Science & Robotics Dept',
    isPinned: false
  },
  {
    id: 'ann_03',
    title: 'Faculty Academic Council Syllabus Review',
    category: 'Notice',
    content: 'All departmental heads and teaching staff are requested to attend the quarterly syllabus verification meeting in Conference Hall B at 03:30 PM on Thursday.',
    audience: 'Teachers',
    publishedDate: '2026-10-19',
    author: 'Dr. Rajesh Sharma (Admin)',
    isPinned: false
  }
];

export const INITIAL_STUDY_NOTES: StudyNote[] = [
  {
    id: 'note_01',
    title: 'Chapter 4: Linear Equations & Balance Method',
    description: 'Comprehensive handwritten lecture notes on linear equation transpositions, algebraic balance method, and solved exemplar problems.',
    subject: 'Mathematics',
    class: '7',
    section: 'A',
    chapterNo: 4,
    author: 'Mrs. Sunita Mukherjee',
    uploadDate: '2026-10-18',
    fileName: 'Class7_Maths_Linear_Equations_Unit4_Handwritten.pdf',
    fileSize: '3.4 MB',
    downloadCount: 38,
    tags: ['Handwritten Notes', 'Step-by-Step Proofs', 'Unit Test Focus'],
    type: 'Handwritten Notes'
  },
  {
    id: 'note_02',
    title: 'Chapter 5: Lines, Angles & Geometric Proofs',
    description: 'Visual geometry handbook with alternate angles, corresponding angles, transversal proofs, and colored ray diagrams.',
    subject: 'Mathematics',
    class: '7',
    section: 'A',
    chapterNo: 5,
    author: 'Mrs. Sunita Mukherjee',
    uploadDate: '2026-10-15',
    fileName: 'Class7_Geometry_Lines_Angles_Handbook.pdf',
    fileSize: '4.2 MB',
    downloadCount: 42,
    tags: ['Visual Diagrams', 'Formula Sheet', 'Theorem Proofs'],
    type: 'Formula Sheet'
  },
  {
    id: 'note_03',
    title: 'Chapter 6: Heat Transfer & Thermal Conductivity',
    description: 'Experimental laboratory notes, convection currents in nature, sea breeze vs land breeze, and NCERT exemplar questions.',
    subject: 'Science',
    class: '7',
    section: 'A',
    chapterNo: 6,
    author: 'Dr. Arvind Roy',
    uploadDate: '2026-10-12',
    fileName: 'Class7_Science_Heat_Transfer_Summary.pdf',
    fileSize: '2.8 MB',
    downloadCount: 35,
    tags: ['Laboratory Notes', 'NCERT Solutions', 'Revision Guide'],
    type: 'Revision Guide'
  },
  {
    id: 'note_04',
    title: 'Chapter 4: Quadratic Equations & Discriminant Nature',
    description: 'Complete high-yield board revision pack with quadratic formula proofs, nature of roots (D > 0, D = 0, D < 0), and 25 standard CBSE questions.',
    subject: 'Mathematics',
    class: '10',
    section: 'A',
    chapterNo: 4,
    author: 'Mrs. Sunita Mukherjee',
    uploadDate: '2026-10-19',
    fileName: 'Class10_Maths_Quadratic_Equations_MasterNotes.pdf',
    fileSize: '5.1 MB',
    downloadCount: 84,
    tags: ['CBSE Board Exam', 'High Yield', 'Handwritten Notes'],
    type: 'Handwritten Notes'
  },
  {
    id: 'note_05',
    title: 'Chapter 12: Electricity & Ohm’s Law Derivations',
    description: 'Series vs Parallel resistance circuits, Joule heating effect, commercial unit of energy calculations, and circuit schematics.',
    subject: 'Physics',
    class: '10',
    section: 'A',
    chapterNo: 12,
    author: 'Dr. Arvind Roy',
    uploadDate: '2026-10-16',
    fileName: 'Class10_Physics_Electricity_Circuits_Complete.pdf',
    fileSize: '4.7 MB',
    downloadCount: 76,
    tags: ['Formula Sheet', 'Circuit Diagrams', 'Board Solved'],
    type: 'Formula Sheet'
  }
];

export const INITIAL_PAYROLL: PayrollRecord[] = [
  { id: 'pr_01', staffId: 'tch_01', staffName: 'Mrs. Sunita Mukherjee', employeeId: 'TCH-101', employeeType: 'Teaching', department: 'Mathematics', designation: 'Senior PGT Mathematics', month: 'October', year: 2026, basic: 92000, allowances: 28000, deductions: 11000, netSalary: 109000, status: 'Pending', dueDate: '2026-10-31' },
  { id: 'pr_02', staffId: 'tch_02', staffName: 'Dr. Arvind Roy', employeeId: 'TCH-102', employeeType: 'Teaching', department: 'Physics', designation: 'PGT Physics', month: 'October', year: 2026, basic: 88000, allowances: 26000, deductions: 10500, netSalary: 103500, status: 'Processing', dueDate: '2026-10-31' },
  { id: 'pr_03', staffId: 'tch_03', staffName: 'Ms. Priya Nambiar', employeeId: 'TCH-103', employeeType: 'Teaching', department: 'English', designation: 'PGT English Literature', month: 'October', year: 2026, basic: 76000, allowances: 21000, deductions: 9000, netSalary: 88000, status: 'Paid', dueDate: '2026-10-31', paidDate: '2026-10-28', paymentMode: 'NEFT', transactionRef: 'PAY-2026-10-0033' },
  { id: 'pr_04', staffId: 'tch_04', staffName: 'Acharya Damodar Das', employeeId: 'TCH-104', employeeType: 'Teaching', department: 'Sanskrit', designation: 'Senior Professor Sanskrit', month: 'October', year: 2026, basic: 80000, allowances: 22000, deductions: 9500, netSalary: 92500, status: 'Pending', dueDate: '2026-10-31' },
  { id: 'pr_05', staffId: 'tch_05', staffName: 'Dr. Meenakshi Sundaram', employeeId: 'TCH-105', employeeType: 'Teaching', department: 'Chemistry', designation: 'PGT Chemistry', month: 'October', year: 2026, basic: 84000, allowances: 24000, deductions: 10000, netSalary: 98000, status: 'Paid', dueDate: '2026-10-31', paidDate: '2026-10-28', paymentMode: 'NEFT', transactionRef: 'PAY-2026-10-0035' },
  { id: 'pr_06', staffId: 'tch_06', staffName: 'Mr. Raghavendra Rao', employeeId: 'TCH-106', employeeType: 'Teaching', department: 'Computer Science', designation: 'PGT Computer Science', month: 'October', year: 2026, basic: 78000, allowances: 20000, deductions: 9200, netSalary: 88800, status: 'Processing', dueDate: '2026-10-31' },
  { id: 'pr_07', staffId: 'tch_11', staffName: 'Mr. Sunil Kumar', employeeId: 'NTS-201', employeeType: 'Non-Teaching', department: 'Administration', designation: 'School Accountant', month: 'October', year: 2026, basic: 38000, allowances: 6000, deductions: 4200, netSalary: 39800, status: 'Pending', dueDate: '2026-10-31' },
  { id: 'pr_08', staffId: 'tch_12', staffName: 'Mrs. Rehana Begum', employeeId: 'NTS-202', employeeType: 'Non-Teaching', department: 'Library', designation: 'Head Librarian', month: 'October', year: 2026, basic: 34000, allowances: 5000, deductions: 3800, netSalary: 35200, status: 'Paid', dueDate: '2026-10-31', paidDate: '2026-10-27', paymentMode: 'IMPS', transactionRef: 'PAY-2026-10-0041' },
  { id: 'pr_09', staffId: 'tch_13', staffName: 'Mr. Ramesh Yadav', employeeId: 'NTS-203', employeeType: 'Non-Teaching', department: 'Laboratory', designation: 'Lab Attendant', month: 'October', year: 2026, basic: 22000, allowances: 3000, deductions: 2500, netSalary: 22500, status: 'Pending', dueDate: '2026-10-31' },
  { id: 'pr_10', staffId: 'tch_14', staffName: 'Mrs. Sushila Devi', employeeId: 'NTS-204', employeeType: 'Non-Teaching', department: 'Administration', designation: 'Office Assistant', month: 'October', year: 2026, basic: 26000, allowances: 4000, deductions: 3000, netSalary: 27000, status: 'Pending', dueDate: '2026-10-31' }
];

export const INITIAL_STAFF_ATTENDANCE: StaffAttendanceRecord[] = [
  { id: 'sat_01', date: '2026-10-20', staffId: 'tch_01', staffName: 'Mrs. Sunita Mukherjee', department: 'Mathematics', status: 'Present' },
  { id: 'sat_02', date: '2026-10-20', staffId: 'tch_02', staffName: 'Dr. Arvind Roy', department: 'Physics', status: 'Present' },
  { id: 'sat_03', date: '2026-10-20', staffId: 'tch_03', staffName: 'Ms. Priya Nambiar', department: 'English', status: 'Half Day', remarks: 'Duty leave' },
  { id: 'sat_04', date: '2026-10-20', staffId: 'tch_04', staffName: 'Acharya Damodar Das', department: 'Sanskrit', status: 'Present' },
  { id: 'sat_05', date: '2026-10-20', staffId: 'tch_11', staffName: 'Mr. Sunil Kumar', department: 'Administration', status: 'Present' },
  { id: 'sat_06', date: '2026-10-20', staffId: 'tch_14', staffName: 'Mrs. Sushila Devi', department: 'Administration', status: 'On Leave' },
  { id: 'sat_07', date: '2026-10-21', staffId: 'tch_01', staffName: 'Mrs. Sunita Mukherjee', department: 'Mathematics', status: 'Present' },
  { id: 'sat_08', date: '2026-10-21', staffId: 'tch_02', staffName: 'Dr. Arvind Roy', department: 'Physics', status: 'Absent', remarks: 'Conference' }
];

export const INITIAL_LEAVE_APPLICATIONS: LeaveApplication[] = [
  { id: 'lv_01', staffId: 'tch_05', staffName: 'Dr. Meenakshi Sundaram', employeeType: 'Teaching', leaveType: 'Casual', fromDate: '2026-10-28', toDate: '2026-10-29', days: 2, reason: 'Attending a national curriculum review workshop.', appliedDate: '2026-10-20', status: 'Pending' },
  { id: 'lv_02', staffId: 'tch_08', staffName: 'Coach Vikram Rathore', employeeType: 'Teaching', leaveType: 'Sick', fromDate: '2026-10-24', toDate: '2026-10-26', days: 3, reason: 'Under medical treatment, physician advised rest.', appliedDate: '2026-10-19', status: 'Pending' },
  { id: 'lv_03', staffId: 'tch_14', staffName: 'Mrs. Sushila Devi', employeeType: 'Non-Teaching', leaveType: 'Earned', fromDate: '2026-10-20', toDate: '2026-10-24', days: 5, reason: 'Family function out of station.', appliedDate: '2026-10-15', status: 'Approved', reviewedBy: 'Dr. Rajesh Sharma', reviewDate: '2026-10-16' },
  { id: 'lv_04', staffId: 'tch_10', staffName: 'Mr. Hemant Chaturvedi', employeeType: 'Teaching', leaveType: 'Other', fromDate: '2026-10-30', toDate: '2026-10-30', days: 1, reason: 'Personal errand.', appliedDate: '2026-10-21', status: 'Pending' }
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'cnv_01',
    participantIds: ['usr_teacher', 'usr_student'],
    participantNames: ['Mrs. Sunita Mukherjee', 'Anoop Awasthi'],
    context: 'Class 10-A · Mathematics',
    messages: [
      { id: 'msg_01', senderId: 'usr_teacher', senderName: 'Mrs. Sunita Mukherjee', senderRole: 'TEACHER', text: 'Anoop, please recheck the graphical representation in Q12 of your homework submission.', timestamp: '2026-10-21T09:12:00', read: true },
      { id: 'msg_02', senderId: 'usr_student', senderName: 'Anoop Awasthi', senderRole: 'STUDENT', text: 'Yes ma\'am, I will correct it and resubmit before the due date.', timestamp: '2026-10-21T09:20:00', read: true },
      { id: 'msg_03', senderId: 'usr_teacher', senderName: 'Mrs. Sunita Mukherjee', senderRole: 'TEACHER', text: 'Good. The Vedic maths shortcut for the same problem is in the notes section.', timestamp: '2026-10-21T09:22:00', read: false }
    ]
  },
  {
    id: 'cnv_02',
    participantIds: ['usr_teacher', 'usr_student'],
    participantNames: ['Mrs. Sunita Mukherjee', 'Anoop Awasthi'],
    context: 'Class 10-A · Doubt Clearing',
    messages: [
      { id: 'msg_04', senderId: 'usr_student', senderName: 'Anoop Awasthi', senderRole: 'STUDENT', text: 'Ma\'am, can you explain the discriminant cases once more before the test?', timestamp: '2026-10-20T15:40:00', read: true },
      { id: 'msg_05', senderId: 'usr_teacher', senderName: 'Mrs. Sunita Mukherjee', senderRole: 'TEACHER', text: 'Sure — D>0 gives two real roots, D=0 equal roots, D<0 imaginary. Ask me any time.', timestamp: '2026-10-20T16:05:00', read: true }
    ]
  }
];
