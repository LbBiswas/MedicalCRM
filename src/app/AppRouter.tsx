import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { useQuery } from '@tanstack/react-query';
import { AppRoute } from '../routes/routeConstants';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { RouteLoader } from '../components/shared/RouteLoader';
import PatientForm from '../components/Patients/PatientForm';
import AppointmentForm from '../components/Appointments/AppointmentForm';
import BillEntryForm from '../components/Bills/BillEntryForm';
import DoctorForm from '../components/Doctors/DoctorForm';
import { getDoctor } from '../services/api';
import LoginPage from '../components/Auth/LoginPage';
import { useAuth } from '../context/useAuth';
import { AccessDeniedPage } from '../routes/AccessDeniedPage';
import { NotFoundPage } from '../routes/NotFoundPage';
import { PublicRoute } from '../routes/PublicRoute';
import { LABORATORY_ROUTES } from '../features/laboratory/constants';

const Dashboard = lazy(() => import('../components/Dashboard/Dashboard'));
const PatientList = lazy(() => import('../components/Patients/PatientList'));
const AppointmentPage = lazy(() => import('../components/Appointments/AppointmentPage'));
const MedicalRecordsList = lazy(() => import('../components/MedicalRecords/MedicalRecordsList'));
const PrescriptionCreatePage = lazy(() => import('../components/Prescriptions/PrescriptionCreatePage'));
const PrescriptionDetailsPage = lazy(() => import('../components/Prescriptions/PrescriptionDetailsPage'));
const PrescriptionList = lazy(() => import('../components/Prescriptions/PrescriptionList'));
const PrescriptionRoutePlaceholder = lazy(() => import('../components/Prescriptions/PrescriptionRoutePlaceholder'));
const DepartmentList = lazy(() => import('../components/Departments/DepartmentList'));
const SpecializationList = lazy(() => import('../components/Specializations/SpecializationList'));
const MedicineList = lazy(() => import('../components/Medicine/MedicineList'));
const ICUList = lazy(() => import('../components/ICU/ICUList'));
const NonICUList = lazy(() => import('../components/NonICU/NonICUList'));
const MedicalTestList = lazy(() => import('../components/MedicalTests/MedicalTestList'));
const BillList = lazy(() => import('../components/Bills/BillList'));
const BillEntryPage = lazy(() => import('../components/Bills/BillEntryPage'));
const AboutUs = lazy(() => import('../components/AboutUs/AboutUs'));
const DoctorList = lazy(() => import('../components/Doctors/DoctorList'));
const IPDEntry = lazy(() => import('../components/IPD/IPDEntry'));
const LabTestCatalogPage = lazy(() => import('../features/laboratory/pages/LabTestCatalogPage'));
const LabTestCreatePage = lazy(() => import('../features/laboratory/pages/LabTestCreatePage'));
const LabTestEditPage = lazy(() => import('../features/laboratory/pages/LabTestEditPage'));
const LabOrdersPage = lazy(() => import('../features/laboratory/pages/LabOrdersPage'));
const LabOrderCreatePage = lazy(() => import('../features/laboratory/pages/LabOrderCreatePage'));
const LabOrderDetailsPage = lazy(() => import('../features/laboratory/pages/LabOrderDetailsPage'));
const ResultEntryPage = lazy(() => import('../features/laboratory/pages/ResultEntryPage'));
const ResultVerificationPage = lazy(() => import('../features/laboratory/pages/ResultVerificationPage'));
const PatientLabHistoryPage = lazy(() => import('../features/laboratory/pages/PatientLabHistoryPage'));

const toRoutePath = (path: string) => path.replace(/^\//, '');

function DoctorFormWrapper({
  doctorId,
  onSave,
  onCancel,
}: {
  doctorId?: string | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const { data: doctorData, isLoading, error } = useQuery({
    queryKey: ['doctor', doctorId],
    queryFn: () => getDoctor(doctorId ?? ''),
    enabled: Boolean(doctorId),
  });

  if (doctorId && isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
        <div className="rounded-lg bg-white p-6 text-center">Loading doctor data...</div>
      </div>
    );
  }

  if (doctorId && error) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
        <div className="rounded-lg bg-white p-6">
          <div className="text-center text-red-500">Error loading doctor data</div>
          <button onClick={onCancel} className="mt-4 rounded bg-gray-300 px-4 py-2">
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <DoctorForm
      doctor={doctorId ? doctorData : undefined}
      onSave={onSave}
      onCancel={onCancel}
    />
  );
}

export function AppRouter() {
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [showBillEntryForm, setShowBillEntryForm] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const { isLoading, user } = useAuth();

  useEffect(() => {
    if (user) {
      sessionStorage.setItem('userName', user.username);
      sessionStorage.setItem('userFullName', user.fullName);
      sessionStorage.setItem('userEmail', user.email);
      sessionStorage.setItem('userId', user.id);
    }
  }, [user]);

  const handleEditDoctor = (doctorId: string) => {
    setEditingDoctorId(doctorId);
    setShowDoctorForm(true);
  };

  const handleCloseDoctorForm = () => {
    setShowDoctorForm(false);
    setEditingDoctorId(null);
  };

  if (isLoading) {
    return <RouteLoader label="Loading authentication..." />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path={AppRoute.Login} element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route element={<ProtectedRoute />}>
          <Route path={AppRoute.Root} element={<DashboardLayout />}>
            <Route index element={<Suspense fallback={<RouteLoader />}><Dashboard /></Suspense>} />
            <Route path="dashboard" element={<Suspense fallback={<RouteLoader />}><Dashboard /></Suspense>} />
            <Route path="patients" element={<Suspense fallback={<RouteLoader />}><PatientList onAddPatient={() => setShowPatientForm(true)} onPatientSelect={() => undefined} /></Suspense>} />
            <Route path="patients/:patientId/ipd-entry" element={<Suspense fallback={<RouteLoader />}><IPDEntry /></Suspense>} />
            <Route path="appointments" element={<Suspense fallback={<RouteLoader />}><AppointmentPage onAddAppointment={() => setShowAppointmentForm(true)} /></Suspense>} />
            <Route path="medical-records" element={<Suspense fallback={<RouteLoader />}><MedicalRecordsList onAddRecord={() => undefined} /></Suspense>} />
            <Route path="prescriptions" element={<Suspense fallback={<RouteLoader />}><PrescriptionList /></Suspense>} />
            <Route path="prescriptions/new" element={<Suspense fallback={<RouteLoader />}><PrescriptionCreatePage /></Suspense>} />
            <Route path="prescriptions/:id" element={<Suspense fallback={<RouteLoader />}><PrescriptionDetailsPage /></Suspense>} />
            <Route path="prescriptions/:id/edit" element={<Suspense fallback={<RouteLoader />}><PrescriptionRoutePlaceholder /></Suspense>} />
            <Route path="patients/:patientId/prescriptions" element={<Suspense fallback={<RouteLoader />}><PrescriptionDetailsPage /></Suspense>} />
            <Route path="doctors" element={<Suspense fallback={<RouteLoader />}><DoctorList onAddDoctor={() => setShowDoctorForm(true)} onEditDoctor={handleEditDoctor} /></Suspense>} />
            <Route path="departments" element={<Suspense fallback={<RouteLoader />}><DepartmentList onAddDepartment={() => undefined} /></Suspense>} />
            <Route path="specializations" element={<Suspense fallback={<RouteLoader />}><SpecializationList /></Suspense>} />
            <Route path={toRoutePath(LABORATORY_ROUTES.LAB_TESTS)} element={<Suspense fallback={<RouteLoader />}><LabTestCatalogPage /></Suspense>} />
            <Route path={toRoutePath(LABORATORY_ROUTES.LAB_TEST_CREATE)} element={<Suspense fallback={<RouteLoader />}><LabTestCreatePage /></Suspense>} />
            <Route path={toRoutePath(LABORATORY_ROUTES.LAB_TEST_EDIT(':id'))} element={<Suspense fallback={<RouteLoader />}><LabTestEditPage /></Suspense>} />
            <Route path={toRoutePath(LABORATORY_ROUTES.LAB_ORDERS)} element={<Suspense fallback={<RouteLoader />}><LabOrdersPage /></Suspense>} />
            <Route path={toRoutePath(LABORATORY_ROUTES.LAB_ORDER_CREATE)} element={<Suspense fallback={<RouteLoader />}><LabOrderCreatePage /></Suspense>} />
            <Route path={toRoutePath(LABORATORY_ROUTES.LAB_ORDER_DETAILS(':id'))} element={<Suspense fallback={<RouteLoader />}><LabOrderDetailsPage /></Suspense>} />
            <Route path={toRoutePath(LABORATORY_ROUTES.LAB_RESULT_ENTRY(':orderItemId'))} element={<Suspense fallback={<RouteLoader />}><ResultEntryPage /></Suspense>} />
            <Route path={toRoutePath(LABORATORY_ROUTES.LAB_RESULT_VERIFY(':resultId'))} element={<Suspense fallback={<RouteLoader />}><ResultVerificationPage /></Suspense>} />
            <Route path={toRoutePath(LABORATORY_ROUTES.PATIENT_LAB_HISTORY(':patientId'))} element={<Suspense fallback={<RouteLoader />}><PatientLabHistoryPage /></Suspense>} />
            <Route path="medicines" element={<Suspense fallback={<RouteLoader />}><MedicineList onAddMedicine={() => undefined} /></Suspense>} />
            <Route path="icu" element={<Suspense fallback={<RouteLoader />}><ICUList /></Suspense>} />
            <Route path="non-icu" element={<Suspense fallback={<RouteLoader />}><NonICUList /></Suspense>} />
            <Route path="medical-tests" element={<Suspense fallback={<RouteLoader />}><MedicalTestList /></Suspense>} />
            <Route path="bills" element={<Suspense fallback={<RouteLoader />}><BillList /></Suspense>} />
            <Route path="bills/entry" element={<Suspense fallback={<RouteLoader />}><BillEntryPage /></Suspense>} />
            <Route path="bills/create" element={<BillEntryForm onSave={() => undefined} onCancel={() => undefined} />} />
            <Route path="about" element={<Suspense fallback={<RouteLoader />}><AboutUs /></Suspense>} />
            <Route path="403" element={<AccessDeniedPage />} />
            <Route path="404" element={<NotFoundPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={AppRoute.NotFound} replace />} />
      </Routes>

      {showPatientForm && (
        <PatientForm onSave={() => setShowPatientForm(false)} onCancel={() => setShowPatientForm(false)} />
      )}
      {showAppointmentForm && (
        <AppointmentForm onSave={() => setShowAppointmentForm(false)} onCancel={() => setShowAppointmentForm(false)} />
      )}
      {showDoctorForm && (
        <DoctorFormWrapper doctorId={editingDoctorId} onSave={handleCloseDoctorForm} onCancel={handleCloseDoctorForm} />
      )}
      {showBillEntryForm && (
        <BillEntryForm onSave={() => setShowBillEntryForm(false)} onCancel={() => setShowBillEntryForm(false)} />
      )}

      <ToastContainer position="top-right" autoClose={3000} closeOnClick pauseOnFocusLoss draggable pauseOnHover theme="light" />
    </BrowserRouter>
  );
}
