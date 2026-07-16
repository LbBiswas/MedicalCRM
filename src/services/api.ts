import { AxiosResponse } from 'axios';
import { axiosInstance } from './axiosInstance';

type ApiPayload = Record<string, unknown>;

// Master/Common Codes
export const getMasterByType = (type: string) => axiosInstance.get(`/commons/fetch-by-types/${type}`).then((res: AxiosResponse) => res.data);

// --- API functions ---
// Patients
export const getPatients = (body: ApiPayload) => axiosInstance.post('/patients/search', body).then((res: AxiosResponse) => res.data);
export const getPatient = (id: string) => axiosInstance.get(`/patients/fetch-by-id/${id}`).then((res: AxiosResponse) => res.data);
export const createPatient = (patient: ApiPayload) => axiosInstance.post('/patients/register', patient).then((res: AxiosResponse) => res.data);
export const updatePatient = (id: string, patient: ApiPayload) => axiosInstance.put(`/patients/${id}`, patient).then((res: AxiosResponse) => res.data);
export const deletePatient = (id: string) => axiosInstance.delete(`/patients/${id}`).then((res: AxiosResponse) => res.data);

// Doctors
export const getDoctors = (body: ApiPayload) => axiosInstance.post('/doctor/search', body).then((res: AxiosResponse) => res.data);
export const getDoctor = (id: string) => axiosInstance.get(`/doctor/${id}`).then((res: AxiosResponse) => res.data);
export const createDoctor = (doctor: ApiPayload) => axiosInstance.post('/doctor/register', doctor).then((res: AxiosResponse) => res.data);
export const updateDoctor = (id: string, doctor: ApiPayload) => axiosInstance.put(`/doctor/update/${id}`, doctor).then((res: AxiosResponse) => res.data);
export const doctorStats = (hospitalId: string) => axiosInstance.get(`/doctor/stats/${hospitalId}`).then((res: AxiosResponse) => res.data);

// Medicine
export const getMedicine = (body: ApiPayload) => axiosInstance.post('/medicine/search', body).then((res: AxiosResponse) => res.data);
export const getMedicineById = (id: string) => axiosInstance.get(`/medicine/${id}`).then((res: AxiosResponse) => res.data);
export const createMedicine = (medicine: ApiPayload) => axiosInstance.post('/medicine/register', medicine).then((res: AxiosResponse) => res.data);
export const updateMedicine = (id: string, medicine: ApiPayload) => axiosInstance.put(`/medicine/update/${id}`, medicine).then((res: AxiosResponse) => res.data); 

// Appointments
export const getAppointments = () => axiosInstance.get('/appointments').then((res: AxiosResponse) => res.data);
export const getAppointment = (id: string) => axiosInstance.get(`/appointment/${id}`).then((res: AxiosResponse) => res.data);
export const createAppointment = (appointment: ApiPayload) => axiosInstance.post('/appointment/register', appointment).then((res: AxiosResponse) => res.data);
export const updateAppointment = (id: string, appointment: ApiPayload) => axiosInstance.put(`/appointment/update/${id}`, appointment).then((res: AxiosResponse) => res.data);
export const cancelAppointment = (id: string) => axiosInstance.patch(`/appointments/${id}/cancel`).then((res: AxiosResponse) => res.data);
export const searchAppointments = (searchParams: ApiPayload) => axiosInstance.post('/appointment/search', searchParams).then((res: AxiosResponse) => res.data);
export const getAppointmentCount = (hospitalId: string, date: string) => axiosInstance.get(`/appointment/search/${hospitalId}/${date}/count`).then((res: AxiosResponse) => res.data);
export const getAppointmentCountByStatus = (hospitalId: string, date: string, status: string) => axiosInstance.get(`/appointment/search/${hospitalId}/${date}/${status}/count`).then((res: AxiosResponse) => res.data);
export const getAppointmentByYearMonth = (hospitalId: string, year: number, month: number) => {
  return axiosInstance.get(`/appointment/search/${hospitalId}/${year}/${month}/status/count`).then((res: AxiosResponse) => res.data);
};  
// Medical Records
export const getMedicalRecords = (patientId?: string) => {
  const endpoint = patientId ? `/medical-records?patientId=${patientId}` : '/medical-records';
  return axiosInstance.get(endpoint).then((res: AxiosResponse) => res.data);
};
export const createMedicalRecord = (record: ApiPayload) => axiosInstance.post('/medical-records/register', record).then((res: AxiosResponse) => res.data);

// Departments
// export const getDepartments = () => axiosInstance.get('/departments').then((res: AxiosResponse) => res.data);

// Staff
export const getStaff = () => axiosInstance.get('/staff').then((res: AxiosResponse) => res.data);
// Hospital 
// export const getHospital = (body: any) => axiosInstance.post('/hospital/search', body).then((res: AxiosResponse) => res.data);
export const createHospital = (hospital: ApiPayload) => axiosInstance.post('/hospital', hospital).then((res: AxiosResponse) => res.data);
export const getHospital = () => {
  const userName = sessionStorage.getItem('userName');
  if (!userName) {
    throw new Error('No userName found in session storage');
  }
  return axiosInstance.get(`user-hospitals/${userName}/hospitals`).then((res: AxiosResponse) => res.data);
};

//Departments API
export const getDepartments = (body: ApiPayload) => axiosInstance.post('/department/search', body).then((res: AxiosResponse) => res.data);
export const getDepartment = (id: string) => axiosInstance.get(`/department/${id}`).then((res: AxiosResponse) => res.data);
export const createDepartment = (department: ApiPayload) => axiosInstance.post('/department', department).then((res: AxiosResponse) => res.data);
export const updateDepartment = (id: string, department: ApiPayload) => axiosInstance.put(`/department/${id}`, department).then((res: AxiosResponse) => res.data);
export const deleteDepartment = (id: string) => axiosInstance.delete(`/department/${id}`).then((res: AxiosResponse) => res.data);
export const getDepartmentByHospitalId = (hospitalId: string) => axiosInstance.get(`/department/by-hospital/${hospitalId}`).then((res: AxiosResponse) => res.data);
// Specialization Api
export const getSpecialization = (body: ApiPayload) => axiosInstance.post('/specialization/search', body).then((res: AxiosResponse) => res.data);
// export const getDoctor = (id: string) => axiosInstance.get(`/doctor/${id}`).then((res: AxiosResponse) => res.data);
export const createSpecialization = (doctor: ApiPayload) => axiosInstance.post('/specialization/register', doctor).then((res: AxiosResponse) => res.data);
export const updateSpecialization = (id: string, doctor: ApiPayload) => axiosInstance.put(`/specialization/${id}`, doctor).then((res: AxiosResponse) => res.data);

//Tax control Api
export const getTaxList =()=> axiosInstance.get('/tax/active').then((res: AxiosResponse) => res.data);

//Common Master Api
export const getMasters = (commonTypeDesc: string) => axiosInstance.post(`/commons/fetch-by-types/${commonTypeDesc}`).then((res: AxiosResponse) => res.data);


