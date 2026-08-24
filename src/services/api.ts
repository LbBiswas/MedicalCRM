import type { AxiosResponse } from 'axios';
import { axiosInstance } from './axiosInstance';
import type {
  ApiPage,
  ApiPayload,
  AppointmentDto,
  AmendMedicalRecordPayload,
  CreateMedicalRecordPayload,
  CreateDepartmentPayload,
  DepartmentDto,
  DepartmentSearchParams,
  DoctorDto,
  CreateSpecializationPayload,
  HospitalMembershipDto,
  LockMedicalRecordPayload,
  MedicalRecordDetailDto,
  MedicalRecordListItemDto,
  MedicalRecordSearchParams,
  PatientEnvelopeDto,
  CancelPrescriptionPayload,
  CreatePrescriptionPayload,
  SpecializationDto,
  SpecializationSearchParams,
  PrescriptionDetailDto,
  PrescriptionListItemDto,
  PrescriptionSearchParams,
  UpdatePrescriptionPayload,
  UpdateDepartmentPayload,
  UpdateDepartmentStatusPayload,
  UpdateSpecializationPayload,
  UpdateSpecializationStatusPayload,
  UpdateMedicalRecordPayload,
} from '../types/api';

type ApiEnvelope<TData> = {
  success: boolean;
  message: string;
  data: TData;
};

const unwrap = <TData>(response: AxiosResponse<ApiEnvelope<TData> | TData>): TData => {
  const payload = response.data;
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as ApiEnvelope<TData>).data;
  }
  return payload as TData;
};

// Master/Common Codes
export const getMasterByType = (type: string, params?: { hospitalId?: string; active?: boolean }) =>
  axiosInstance
    .get<ApiEnvelope<unknown[]>>(`/commons/fetch-by-types/${type}`, { params })
    .then(unwrap);

export const getMasters = getMasterByType;

// Patients
export const getPatients = (body: ApiPayload) =>
  axiosInstance
    .post<ApiEnvelope<ApiPage<PatientEnvelopeDto>>>('/patients/search', body)
    .then(unwrap);
export const getPatient = (id: string) =>
  axiosInstance.get<ApiEnvelope<PatientEnvelopeDto>>(`/patients/fetch-by-id/${id}`).then(unwrap);
export const createPatient = (patient: ApiPayload) =>
  axiosInstance.post<ApiEnvelope<PatientEnvelopeDto>>('/patients/register', patient).then(unwrap);
export const updatePatient = (id: string, patient: ApiPayload) =>
  axiosInstance.put<ApiEnvelope<PatientEnvelopeDto>>(`/patients/${id}`, patient).then(unwrap);
export const deletePatient = (id: string) =>
  axiosInstance.delete<ApiEnvelope<Record<string, never>>>(`/patients/${id}`).then(unwrap);

// Doctors
export const getDoctors = (body: ApiPayload) =>
  axiosInstance.post<ApiEnvelope<ApiPage<DoctorDto>>>('/doctor/search', body).then(unwrap);
export const getDoctor = (id: string) =>
  axiosInstance.get<ApiEnvelope<DoctorDto>>(`/doctor/${id}`).then(unwrap);
export const createDoctor = (doctor: ApiPayload) =>
  axiosInstance.post<ApiEnvelope<DoctorDto>>('/doctor/register', doctor).then(unwrap);
export interface DoctorAccountCreatePayload {
  mode: 'create';
  username: string;
  email: string;
  phone?: string;
  fullName: string;
  password: string;
  employeeId?: string;
}

export interface DoctorProvisionWithAccountPayload {
  doctor: ApiPayload;
  account: DoctorAccountCreatePayload;
}

export const createDoctorWithAccount = (payload: DoctorProvisionWithAccountPayload) =>
  axiosInstance.post<ApiEnvelope<DoctorDto>>('/doctor/register-with-account', payload).then(unwrap);
export const updateDoctor = (id: string, doctor: ApiPayload) =>
  axiosInstance.put<ApiEnvelope<DoctorDto>>(`/doctor/update/${id}`, doctor).then(unwrap);
export const deleteDoctor = (id: string) =>
  axiosInstance.delete<ApiEnvelope<Record<string, never>>>(`/doctor/${id}`).then(unwrap);
export const doctorStats = (hospitalId: string) =>
  axiosInstance
    .get<ApiEnvelope<Record<string, number>>>(`/doctor/stats/${hospitalId}`)
    .then(unwrap);

// Appointments
export const getAppointments = () => searchAppointments({ page: 0, size: 20 });
export const getAppointment = (id: string) =>
  axiosInstance.get<ApiEnvelope<AppointmentDto>>(`/appointment/${id}`).then(unwrap);
export const getAppointmentByNumber = (appointmentNumber: string) =>
  axiosInstance
    .get<ApiEnvelope<AppointmentDto>>(`/appointment/number/${appointmentNumber}`)
    .then(unwrap);
export const createAppointment = (appointment: ApiPayload) =>
  axiosInstance
    .post<ApiEnvelope<AppointmentDto>>('/appointment/register', appointment)
    .then(unwrap);
export const updateAppointment = (id: string, appointment: ApiPayload) =>
  axiosInstance
    .put<ApiEnvelope<AppointmentDto>>(`/appointment/update/${id}`, appointment)
    .then(unwrap);
export const cancelAppointment = (id: string, cancellationReason: string) =>
  axiosInstance
    .patch<ApiEnvelope<AppointmentDto>>(`/appointments/${id}/cancel`, { cancellationReason })
    .then(unwrap);
export const searchAppointments = (searchParams: ApiPayload) =>
  axiosInstance
    .post<ApiEnvelope<ApiPage<AppointmentDto>>>('/appointment/search', searchParams)
    .then(unwrap);
export const getAppointmentCount = (hospitalId: string, date: string) =>
  axiosInstance
    .get<ApiEnvelope<{ count: number }>>(`/appointment/search/${hospitalId}/${date}/count`)
    .then(unwrap);
export const getAppointmentCountByStatus = (hospitalId: string, date: string, status: string) =>
  axiosInstance
    .get<ApiEnvelope<{ count: number }>>(
      `/appointment/search/${hospitalId}/${date}/${status}/count`
    )
    .then(unwrap);
export const getAppointmentByYearMonth = (hospitalId: string, year: number, month: number) =>
  axiosInstance
    .get<ApiEnvelope<Array<{ date: string; countList: Array<{ status: string; count: number }> }>>>(
      `/appointment/search/${hospitalId}/${year}/${month}/status/count`
    )
    .then(unwrap);

// Medical Records
export const searchMedicalRecords = (params: MedicalRecordSearchParams) =>
  axiosInstance
    .get<ApiEnvelope<ApiPage<MedicalRecordListItemDto>>>('/medical-records', { params })
    .then(unwrap);
export const getMedicalRecord = (id: string) =>
  axiosInstance.get<ApiEnvelope<MedicalRecordDetailDto>>(`/medical-records/${id}`).then(unwrap);
export const createMedicalRecord = (record: CreateMedicalRecordPayload) =>
  axiosInstance
    .post<ApiEnvelope<MedicalRecordDetailDto>>('/medical-records/register', record)
    .then(unwrap);
export const updateMedicalRecord = (id: string, record: UpdateMedicalRecordPayload) =>
  axiosInstance
    .patch<ApiEnvelope<MedicalRecordDetailDto>>(`/medical-records/${id}`, record)
    .then(unwrap);
export const lockMedicalRecord = (id: string, payload: LockMedicalRecordPayload) =>
  axiosInstance
    .post<ApiEnvelope<MedicalRecordDetailDto>>(`/medical-records/${id}/lock`, payload)
    .then(unwrap);
export const amendMedicalRecord = (id: string, payload: AmendMedicalRecordPayload) =>
  axiosInstance
    .post<ApiEnvelope<MedicalRecordDetailDto>>(`/medical-records/${id}/amendments`, payload)
    .then(unwrap);

// Prescriptions
export const searchPrescriptions = (params: PrescriptionSearchParams = {}) =>
  axiosInstance
    .get<ApiEnvelope<ApiPage<PrescriptionListItemDto>>>('/prescriptions', { params })
    .then(unwrap);
export const getPrescription = (id: string) =>
  axiosInstance.get<ApiEnvelope<PrescriptionDetailDto>>(`/prescriptions/${id}`).then(unwrap);
export const getPrescriptionByNumber = (prescriptionNumber: string) =>
  axiosInstance
    .get<ApiEnvelope<PrescriptionDetailDto>>(`/prescriptions/number/${prescriptionNumber}`)
    .then(unwrap);
export const getPatientPrescriptionHistory = (
  patientId: string,
  params: Omit<PrescriptionSearchParams, 'patientId'> = {}
) =>
  axiosInstance
    .get<ApiEnvelope<ApiPage<PrescriptionListItemDto>>>(`/patients/${patientId}/prescriptions`, {
      params,
    })
    .then(unwrap);
export const createPrescription = (prescription: CreatePrescriptionPayload) =>
  axiosInstance
    .post<ApiEnvelope<PrescriptionDetailDto>>('/prescriptions', prescription)
    .then(unwrap);
export const updatePrescription = (id: string, prescription: UpdatePrescriptionPayload) =>
  axiosInstance
    .put<ApiEnvelope<PrescriptionDetailDto>>(`/prescriptions/${id}`, prescription)
    .then(unwrap);
export const cancelPrescription = (id: string, payload: CancelPrescriptionPayload) =>
  axiosInstance
    .post<ApiEnvelope<PrescriptionDetailDto>>(`/prescriptions/${id}/cancel`, payload)
    .then(unwrap);

// Staff
export const getStaff = () => axiosInstance.get<ApiEnvelope<unknown[]>>('/staff').then(unwrap);

// Hospital
export const createHospital = (hospital: ApiPayload) =>
  axiosInstance.post<ApiEnvelope<unknown>>('/hospital', hospital).then(unwrap);
export const getHospital = () => {
  const userName = sessionStorage.getItem('userName');
  if (!userName) {
    throw new Error('No userName found in session storage');
  }
  return axiosInstance
    .get<ApiEnvelope<HospitalMembershipDto[]>>(`user-hospitals/${userName}/hospitals`)
    .then(unwrap);
};

// Departments
export const searchDepartments = (params: DepartmentSearchParams = {}) =>
  axiosInstance.get<ApiEnvelope<ApiPage<DepartmentDto>>>('/departments', { params }).then(unwrap);
export const getDepartmentDetail = (id: string) =>
  axiosInstance.get<ApiEnvelope<DepartmentDto>>(`/departments/${id}`).then(unwrap);
export const createDepartmentMaster = (department: CreateDepartmentPayload) =>
  axiosInstance.post<ApiEnvelope<DepartmentDto>>('/departments', department).then(unwrap);
export const updateDepartmentMaster = (id: string, department: UpdateDepartmentPayload) =>
  axiosInstance.put<ApiEnvelope<DepartmentDto>>(`/departments/${id}`, department).then(unwrap);
export const updateDepartmentStatus = (id: string, payload: UpdateDepartmentStatusPayload) =>
  axiosInstance
    .patch<ApiEnvelope<DepartmentDto>>(`/departments/${id}/status`, payload)
    .then(unwrap);
export const deleteDepartmentMaster = (id: string) =>
  axiosInstance.delete<ApiEnvelope<Record<string, never>>>(`/departments/${id}`).then(unwrap);
export const getDepartments = (body: ApiPayload) =>
  axiosInstance.post<ApiEnvelope<ApiPage<DepartmentDto>>>('/department/search', body).then(unwrap);
export const getDepartment = (id: string) =>
  axiosInstance.get<ApiEnvelope<DepartmentDto>>(`/department/${id}`).then(unwrap);
export const createDepartment = (department: ApiPayload) =>
  axiosInstance.post<ApiEnvelope<DepartmentDto>>('/department', department).then(unwrap);
export const updateDepartment = (id: string, department: ApiPayload) =>
  axiosInstance.put<ApiEnvelope<DepartmentDto>>(`/department/${id}`, department).then(unwrap);
export const deleteDepartment = (id: string) =>
  axiosInstance.delete<ApiEnvelope<Record<string, never>>>(`/department/${id}`).then(unwrap);
export const getDepartmentByHospitalId = (hospitalId: string) =>
  axiosInstance
    .get<ApiEnvelope<DepartmentDto[]>>(`/department/by-hospital/${hospitalId}`)
    .then(unwrap);

// Specialization
export const searchSpecializations = (params: SpecializationSearchParams = {}) =>
  axiosInstance
    .get<ApiEnvelope<ApiPage<SpecializationDto>>>('/specializations', { params })
    .then(unwrap);
export const getSpecializationDetail = (id: string) =>
  axiosInstance.get<ApiEnvelope<SpecializationDto>>(`/specializations/${id}`).then(unwrap);
export const createSpecializationMaster = (specialization: CreateSpecializationPayload) =>
  axiosInstance
    .post<ApiEnvelope<SpecializationDto>>('/specializations', specialization)
    .then(unwrap);
export const updateSpecializationMaster = (
  id: string,
  specialization: UpdateSpecializationPayload
) =>
  axiosInstance
    .put<ApiEnvelope<SpecializationDto>>(`/specializations/${id}`, specialization)
    .then(unwrap);
export const updateSpecializationStatus = (
  id: string,
  payload: UpdateSpecializationStatusPayload
) =>
  axiosInstance
    .patch<ApiEnvelope<SpecializationDto>>(`/specializations/${id}/status`, payload)
    .then(unwrap);
export const deleteSpecializationMaster = (id: string) =>
  axiosInstance.delete<ApiEnvelope<Record<string, never>>>(`/specializations/${id}`).then(unwrap);
export const getSpecialization = (body: ApiPayload) =>
  axiosInstance
    .post<ApiEnvelope<ApiPage<SpecializationDto>>>('/specialization/search', body)
    .then(unwrap);
export const createSpecialization = (specialization: ApiPayload) =>
  axiosInstance
    .post<ApiEnvelope<SpecializationDto>>('/specialization/register', specialization)
    .then(unwrap);
export const updateSpecialization = (id: string, specialization: ApiPayload) =>
  axiosInstance
    .put<ApiEnvelope<SpecializationDto>>(`/specialization/${id}`, specialization)
    .then(unwrap);

// Tax control
export const getTaxList = () =>
  axiosInstance.get<ApiEnvelope<unknown[]>>('/tax/active').then(unwrap);

// Later-phase modules: kept for compile compatibility until backend modules are approved.
export const getMedicine = (body: ApiPayload) =>
  axiosInstance.post<ApiEnvelope<unknown>>('/medicine/search', body).then(unwrap);
export const getMedicineById = (id: string) =>
  axiosInstance.get<ApiEnvelope<unknown>>(`/medicine/${id}`).then(unwrap);
export const createMedicine = (medicine: ApiPayload) =>
  axiosInstance.post<ApiEnvelope<unknown>>('/medicine/register', medicine).then(unwrap);
export const updateMedicine = (id: string, medicine: ApiPayload) =>
  axiosInstance.put<ApiEnvelope<unknown>>(`/medicine/update/${id}`, medicine).then(unwrap);
