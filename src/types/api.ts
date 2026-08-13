export interface ApiSuccess<TData> {
  success: boolean;
  message: string;
  data: TData;
  meta?: Record<string, unknown>;
}

export interface ApiPage<TItem> {
  content: TItem[];
  page: number;
  pageNumber?: number;
  size: number;
  pageSize?: number;
  totalElements: number;
  totalPages: number;
  first?: boolean;
  last?: boolean;
  hasNext?: boolean;
  hasPrevious?: boolean;
}

export interface HospitalMembershipDto {
  id: string;
  userId: string;
  hospitalId: string;
  hospitalCode: string;
  hospitalName: string;
  employeeId: string | null;
  roles: string[];
}

export interface AuthUserDto {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone?: string | null;
  roles?: string[];
  permissions?: string[];
  hospitals?: HospitalMembershipDto[];
}

export interface AuthLoginData {
  token: string;
  accessToken: string;
  refreshToken: string;
  user: AuthUserDto;
}

export interface PatientDto {
  id: string;
  patientId: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  genderCode: { commonCode: string; commonDesc: string } | string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  bloodType: string;
  bloodTypeCode: { commonCode: string; commonDesc: string } | null;
  allergies: string;
  medicalHistory: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface PatientDocumentDto {
  id: string;
  type: string;
  documentTypeCode: string;
  documentNumber: string;
  isVerified: boolean;
  verifiedBy: string | null;
  verifiedAt: string | null;
  fileId: string | null;
}

export interface PatientEnvelopeDto {
  patientDTO: PatientDto;
  patientDocumentDTO: PatientDocumentDto[];
}

export interface DepartmentDto {
  id: string;
  hospitalId: string;
  deptCode: string;
  code?: string;
  name: string;
  description: string | null;
  location: string | null;
  phone: string | null;
  headDoctorId: string | null;
  active: boolean;
  status?: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export type DepartmentStatus = 'ACTIVE' | 'INACTIVE';

export interface DepartmentSearchParams {
  search?: string;
  status?: DepartmentStatus;
  page?: number;
  size?: number;
  sortBy?: 'code' | 'deptCode' | 'name' | 'createdAt';
  sortDirection?: 'asc' | 'desc';
}

export interface CreateDepartmentPayload {
  code: string;
  name: string;
  description?: string;
  status?: DepartmentStatus;
}

export interface UpdateDepartmentPayload {
  code?: string;
  name?: string;
  description?: string;
  status?: DepartmentStatus;
}

export interface UpdateDepartmentStatusPayload {
  status: DepartmentStatus;
}

export interface SpecializationDto {
  id: string;
  hospitalId: string;
  departmentId: string;
  code?: string;
  name?: string;
  speciality: string;
  nameSpecialization?: string;
  nameSpecilization?: string;
  description?: string | null;
  active?: boolean;
  status?: DepartmentStatus;
  createdAt?: string;
  updatedAt?: string;
  departmentDTO?: { id: string; name: string; active: boolean } | null;
}

export type SpecializationStatus = DepartmentStatus;

export interface SpecializationSearchParams {
  search?: string;
  departmentId?: string;
  status?: SpecializationStatus;
  page?: number;
  size?: number;
  sortBy?: 'code' | 'name' | 'speciality' | 'createdAt';
  sortDirection?: 'asc' | 'desc';
}

export interface CreateSpecializationPayload {
  departmentId: string;
  code: string;
  name: string;
  description?: string;
  status?: SpecializationStatus;
}

export interface UpdateSpecializationPayload {
  departmentId?: string;
  code?: string;
  name?: string;
  description?: string;
  status?: SpecializationStatus;
}

export interface UpdateSpecializationStatusPayload {
  status: SpecializationStatus;
}

export interface DoctorDto {
  id: string;
  hospitalId: string;
  userId: string | null;
  departmentId: string;
  doctorCode: string | null;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  experienceYears: number;
  consultationCharge: number;
  active: boolean;
  departmentDTO: { id: string; name: string; active: boolean } | null;
  degrees: Array<{
    id: string;
    degreeName: string;
    institute: string;
    yearOfPassing: number;
    licenseCode: string;
  }>;
  specializations: Array<{
    id: string;
    speciality: string;
    nameSpecialization?: string;
    nameSpecilization?: string;
  }>;
  availability: Array<{
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotMinutes: number;
    active: boolean;
  }>;
}

export type AppointmentStatus =
  'draft' | 'scheduled' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled' | 'no_show';

export interface AppointmentDto {
  id: string;
  hospitalId: string;
  appointmentNumber: string;
  visitNumber?: string;
  patientId: string;
  doctorId: string;
  departmentId: string | null;
  specializationId: string | null;
  appointmentDate: string;
  appointmentTime: string;
  durationMinutes: number;
  status: AppointmentStatus;
  appointmentStatusCode: AppointmentStatus;
  visitType?: string;
  reason: string;
  chiefComplaint?: string;
  priority?: string | null;
  referralSource?: string | null;
  notes: string;
  patientDTO: {
    id: string;
    patientId: string;
    firstName: string;
    lastName: string;
    fullName: string;
  };
  doctorDTO: {
    id: string;
    doctorCode: string | null;
    firstName: string;
    lastName: string;
    fullName: string;
  };
  departmentDTO: { id: string; name: string } | null;
  specializationDTO: { id: string; speciality: string } | null;
  createdAt: string;
  updatedAt: string;
}

export type MedicalRecordStatus = 'draft' | 'in_progress' | 'completed' | 'locked' | 'amended';

export type RecordType = 'opd' | 'emergency';

export interface MedicalRecordListItemDto {
  id: string;
  hospitalId: string;
  patientId: string;
  doctorId: string;
  appointmentId: string | null;
  encounterId: string | null;
  recordType: RecordType;
  status: MedicalRecordStatus;
  recordDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface MedicalRecordDetailDto extends MedicalRecordListItemDto {
  diagnosis: string;
  treatment: string;
  notes: string | null;
  version: number;
  parentRecordId: string | null;
  lockedAt: string | null;
  createdBy: string;
}

export interface MedicalRecordSearchParams {
  hospitalId: string;
  patientId?: string;
  doctorId?: string;
  appointmentId?: string;
  encounterId?: string;
  recordType?: RecordType;
  status?: MedicalRecordStatus;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
  sort?: string | string[];
}

export interface CreateMedicalRecordPayload {
  hospitalId: string;
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  encounterId?: string;
  recordType: RecordType;
  diagnosis: string;
  treatment: string;
  notes?: string;
  recordDate: string;
}

export interface UpdateMedicalRecordPayload {
  diagnosis?: string;
  treatment?: string;
  notes?: string;
  status?: MedicalRecordStatus;
  expectedVersion?: number;
}

export interface LockMedicalRecordPayload {
  lockedBy: string;
  expectedVersion?: number;
}

export interface AmendMedicalRecordPayload {
  recordType: RecordType;
  diagnosis: string;
  treatment: string;
  notes?: string;
  recordDate: string;
  createdBy: string;
  expectedParentVersion?: number;
}

export type PrescriptionStatus = 'DRAFT' | 'ACTIVE' | 'CANCELLED';

export interface PrescriptionItemDto {
  id: string;
  lineNumber: number;
  medicineId: string | null;
  medicineName: string;
  dosage: string | null;
  frequency: string | null;
  duration: string | null;
  quantity: number | null;
  instructions: string | null;
}

export interface PrescriptionDetailDto {
  id: string;
  prescriptionNumber: string;
  patientId: string;
  doctorId: string;
  encounterId: string | null;
  medicalRecordId: string | null;
  status: PrescriptionStatus;
  notes: string | null;
  prescribedAt: string;
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
  cancellationReason: string | null;
  version: number;
  items: PrescriptionItemDto[];
}

export type PrescriptionListItemDto = PrescriptionDetailDto;

export interface PrescriptionSearchParams {
  patientId?: string;
  doctorId?: string;
  status?: PrescriptionStatus;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  size?: number;
}

export interface PrescriptionItemPayload {
  lineNumber: number;
  medicineId?: string | null;
  medicineName: string;
  dosage?: string | null;
  frequency?: string | null;
  duration?: string | null;
  quantity?: number | null;
  instructions?: string | null;
}

export interface CreatePrescriptionPayload {
  patientId: string;
  doctorId: string;
  encounterId?: string;
  medicalRecordId?: string;
  status?: Extract<PrescriptionStatus, 'DRAFT' | 'ACTIVE'>;
  notes?: string;
  prescribedAt?: string;
  items: PrescriptionItemPayload[];
}

export interface UpdatePrescriptionPayload {
  expectedVersion: number;
  status?: Extract<PrescriptionStatus, 'DRAFT' | 'ACTIVE'>;
  notes?: string | null;
  prescribedAt?: string;
  items?: PrescriptionItemPayload[];
}

export interface CancelPrescriptionPayload {
  expectedVersion: number;
  cancellationReason: string;
}

export type ApiPayload = Record<string, unknown>;
