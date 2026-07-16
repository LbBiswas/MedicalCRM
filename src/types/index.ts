export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  bloodType: string;
  allergies: string[];
  medicalHistory: string;
  createdAt: string;
  updatedAt: string;
}

export interface Doctor {
  id: string;
  hospitalId: string;
  nameSpecilization: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specializations: Array<{
    id: string;
    speciality: string;
  }>;
  degrees: Array<{
    id: string;
    degreeName: string;
    institute: string;
    yearOfPassing: number;
    licenseCode: string;
    doctorId: string;
  }>;
  department: {
    id: string;
    name: string;
    active: boolean;
  };
  experience: number;
  consultationCharge: number;
  createdAt: string;
  updatedAt: string;
  active: boolean;
  // Legacy fields for backward compatibility
  specialization?: string;
  licenseNumber?: string;
  availability?: DoctorAvailability[];
}

export interface DoctorAvailability {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string;
  endTime: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentDate: string;
  appointmentTime: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  reason: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  doctor?: Doctor;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  diagnosis: string;
  treatment: string;
  prescription: string;
  notes: string;
  recordDate: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  doctor?: Doctor;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  headDoctorId?: string;
  location: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
}

export interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'nurse' | 'admin' | 'technician' | 'pharmacist';
  department: string;
  employeeId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  manufacturer: string;
  category: string;
  dosage: string;
  unit: string;
  price: number;
  stock: number;
  minStock: number;
  expiryDate: string;
  batchNumber: string;
  sgstRate: number;
  cgstRate: number;
  igstRate: number;
  serviceTaxRate: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface MedicineBatch {
  id: string;
  medicineId: string;
  batchNumber: string;
  manufacturingDate: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  sgstRate: number;
  cgstRate: number;
  igstRate: number;
  serviceTaxRate: number;
  isExpired: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PatientDocument {
  id: string;
  type: 'aadhar' | 'pan' | 'voter' | 'ration' | 'driving_license' | 'passport';
  number: string;
  isVerified: boolean;
}

// Add documents to Patient interface
export interface Patient {
  id: string;
  patientId?: string; // Add patientId field
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  bloodType: string;
  allergies: string[];
  medicalHistory: string;
  documents?: PatientDocument[]; // Add documents field
  createdAt: string;
  updatedAt: string;
}

export interface ICUBed {
  id: string;
  bedNumber: string;
  ward: string;
  patientId?: string;
  status: 'occupied' | 'available' | 'maintenance' | 'cleaning';
  equipment: string[];
  dailyRate: number;
  assignedDate?: string;
  dischargeDate?: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
}

export interface NonICUBed {
  id: string;
  bedNumber: string;
  ward: string;
  roomType: 'general' | 'private' | 'semi-private';
  patientId?: string;
  status: 'occupied' | 'available' | 'maintenance' | 'cleaning';
  dailyRate: number;
  assignedDate?: string;
  dischargeDate?: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
}

export interface MedicalTest {
  phone: string; // Required field
  id: string;
  name: string;
  category: 'blood' | 'urine' | 'imaging' | 'cardiac' | 'neurological' | 'other';
  description: string;
  price: number;
  duration: number; // in minutes
  preparation: string;
  department: string;
  documents: PatientDocument[]; // Required - at least one document
  createdAt: string;
  updatedAt: string;
}

export interface TaxCalculation {
  sgst: number;
  cgst: number;
  igst: number;
  serviceTax: number;
  totalTax: number;
}

export interface TestOrder {
  id: string;
  patientId: string;
  doctorId: string;
  testId: string;
  status: 'ordered' | 'in-progress' | 'completed' | 'cancelled';
  orderDate: string;
  scheduledDate?: string;
  completedDate?: string;
  results?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  doctor?: Doctor;
  test?: MedicalTest;
}

export interface BillItem {
  id: string;
  type: 'consultation' | 'medicine' | 'test' | 'bed' | 'procedure' | 'other';
  description: string;
  batchId?: string; // For medicines
  selectedItemId?: string; // For dynamic item selection
  quantity: number;
  unitPrice: number;
  sgstRate: number;
  cgstRate: number;
  igstRate: number;
  serviceTaxRate: number;
  sgstAmount: number;
  cgstAmount: number;
  igstAmount: number;
  serviceTaxAmount: number;
  totalPrice: number;
  date: string;
}

export interface Bill {
  id: string;
  patientId: string;
  billNumber: string;
  status: 'draft' | 'pending' | 'paid' | 'partially-paid' | 'overdue';
  items: BillItem[];
  subtotal: number;
  totalSgst: number;
  totalCgst: number;
  totalIgst: number;
  totalServiceTax: number;
  totalTax: number;
  discount: number;
  discountType: 'percentage' | 'amount';
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  billDate: string;
  dueDate: string;
  paidDate?: string;
  paymentMethod?: 'cash' | 'card' | 'insurance' | 'bank-transfer';
  notes?: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
}

export interface IPDEntry {
  id: string;
  patientId: string;
  admissionId?: string;
  entryDate: string;
  entryTime: string;
  entryType: 'doctor_visit' | 'medication' | 'lab_test' | 'procedure' | 'nursing_note';
  doctorId?: string;
  medicineId?: string;
  testId?: string;
  description: string;
  quantity?: number;
  dosage?: string;
  frequency?: string;
  duration?: string;
  results?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  doctor?: Doctor;
  medicine?: Medicine;
  test?: MedicalTest;
}

export interface IPDAdmission {
  id: string;
  patientId: string;
  primaryDoctorId: string;
  bedId: string;
  bedType: 'icu' | 'non-icu';
  admissionDate: string;
  dischargeDate?: string;
  admissionType: 'emergency' | 'planned' | 'transfer';
  primaryDiagnosis: string;
  treatmentPlan: string;
  dischargeSummary?: string;
  totalCost: number;
  status: 'admitted' | 'discharged' | 'transferred';
  notes?: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  primaryDoctor?: Doctor;
  bed?: ICUBed | NonICUBed;
  entries?: IPDEntry[];
}