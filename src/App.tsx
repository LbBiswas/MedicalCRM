import { lazy, Suspense, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import MainLayout from './components/MainLayout';
import PatientForm from './components/Patients/PatientForm';
import AppointmentForm from './components/Appointments/AppointmentForm';
import BillEntryForm from './components/Bills/BillEntryForm';
import DoctorForm from './components/Doctors/DoctorForm';
import { useQuery } from '@tanstack/react-query';
import { getDoctor } from './services/api';
import LoginPage from './components/Auth/LoginPage';
import { useAuth } from './context/useAuth';

const Dashboard = lazy(() => import('./components/Dashboard/Dashboard'));
const PatientList = lazy(() => import('./components/Patients/PatientList'));
const AppointmentPage = lazy(() => import('./components/Appointments/AppointmentPage'));
const MedicalRecordsList = lazy(() => import('./components/MedicalRecords/MedicalRecordsList'));
const PrescriptionCreatePage = lazy(() => import('./components/Prescriptions/PrescriptionCreatePage'));
const PrescriptionDetailsPage = lazy(() => import('./components/Prescriptions/PrescriptionDetailsPage'));
const PrescriptionList = lazy(() => import('./components/Prescriptions/PrescriptionList'));
const PrescriptionRoutePlaceholder = lazy(() => import('./components/Prescriptions/PrescriptionRoutePlaceholder'));
const DepartmentList = lazy(() => import('./components/Departments/DepartmentList'));
const MedicineList = lazy(() => import('./components/Medicine/MedicineList'));
const ICUList = lazy(() => import('./components/ICU/ICUList'));
const NonICUList = lazy(() => import('./components/NonICU/NonICUList'));
const MedicalTestList = lazy(() => import('./components/MedicalTests/MedicalTestList'));
const BillList = lazy(() => import('./components/Bills/BillList'));
const BillEntryPage = lazy(() => import('./components/Bills/BillEntryPage'));
const AboutUs = lazy(() => import('./components/AboutUs/AboutUs'));
const DoctorList = lazy(() => import('./components/Doctors/DoctorList'));
const IPDEntry = lazy(() => import('./components/IPD/IPDEntry'));

const PageLoader = () => (
  <div className="min-h-[50vh] flex items-center justify-center text-gray-600">
    Loading page...
  </div>
);

// Doctor Form Wrapper Component to handle edit mode
function DoctorFormWrapper({ doctorId, onSave, onCancel }: { doctorId?: string | null; onSave: () => void; onCancel: () => void }) {
  const { data: doctorData, isLoading, error } = useQuery({
    queryKey: ['doctor', doctorId],
    queryFn: () => getDoctor(doctorId!),
    enabled: !!doctorId,
  });

  if (doctorId && isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-6">
          <div className="text-center">Loading doctor data...</div>
        </div>
      </div>
    );
  }

  if (doctorId && error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-6">
          <div className="text-center text-red-500">Error loading doctor data</div>
          <button onClick={onCancel} className="mt-4 px-4 py-2 bg-gray-300 rounded">Close</button>
        </div>
      </div>
    );
  }

  return (
    <DoctorForm 
      doctor={doctorId ? doctorData?.data : undefined} 
      onSave={onSave} 
      onCancel={onCancel} 
    />
  );
}

function App() {
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [showBillEntryForm, setShowBillEntryForm] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const { isAuthenticated, isLoading, user } = useAuth();

  // Handler for editing doctor
  const handleEditDoctor = (doctorId: string) => {
    setEditingDoctorId(doctorId);
    setShowDoctorForm(true);
  };

  // Handler for closing doctor form
  const handleCloseDoctorForm = () => {
    setShowDoctorForm(false);
    setEditingDoctorId(null);
  };

  useEffect(() => {
    if (user) {
      sessionStorage.setItem('userName', user.username);
      sessionStorage.setItem('userFullName', user.fullName);
      sessionStorage.setItem('userEmail', user.email);
      sessionStorage.setItem('userId', user.id);
    }
  }, [user]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading authentication...</div>;
  }

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      </>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
          <Route path="dashboard" element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
          <Route path="patients" element={<Suspense fallback={<PageLoader />}><PatientList onAddPatient={() => setShowPatientForm(true)} onPatientSelect={() => undefined} /></Suspense>} />
          <Route path="patients/:patientId/ipd-entry" element={<Suspense fallback={<PageLoader />}><IPDEntry /></Suspense>} />
          <Route path="appointments" element={<Suspense fallback={<PageLoader />}><AppointmentPage onAddAppointment={() => setShowAppointmentForm(true)} /></Suspense>} />
          <Route path="medical-records" element={<Suspense fallback={<PageLoader />}><MedicalRecordsList onAddRecord={() => { }} /></Suspense>} />
          <Route path="prescriptions" element={<Suspense fallback={<PageLoader />}><PrescriptionList /></Suspense>} />
          <Route path="prescriptions/new" element={<Suspense fallback={<PageLoader />}><PrescriptionCreatePage /></Suspense>} />
          <Route path="prescriptions/:id" element={<Suspense fallback={<PageLoader />}><PrescriptionDetailsPage /></Suspense>} />
          <Route path="prescriptions/:id/edit" element={<Suspense fallback={<PageLoader />}><PrescriptionRoutePlaceholder /></Suspense>} />
          <Route path="patients/:patientId/prescriptions" element={<Suspense fallback={<PageLoader />}><PrescriptionDetailsPage /></Suspense>} />
          <Route path="doctors" element={<Suspense fallback={<PageLoader />}><DoctorList onAddDoctor={() => setShowDoctorForm(true)} onEditDoctor={handleEditDoctor} /></Suspense>} />
          <Route path="departments" element={<Suspense fallback={<PageLoader />}><DepartmentList onAddDepartment={() => { }} /></Suspense>} />
          <Route path="medicines" element={<Suspense fallback={<PageLoader />}><MedicineList onAddMedicine={() => { }} /></Suspense>} />
          <Route path="icu" element={<Suspense fallback={<PageLoader />}><ICUList /></Suspense>} />
          <Route path="non-icu" element={<Suspense fallback={<PageLoader />}><NonICUList /></Suspense>} />
          <Route path="medical-tests" element={<Suspense fallback={<PageLoader />}><MedicalTestList /></Suspense>} />
          <Route path="bills" element={<Suspense fallback={<PageLoader />}><BillList /></Suspense>} />
          <Route path="bills/entry" element={<Suspense fallback={<PageLoader />}><BillEntryPage /></Suspense>} />
          <Route path="bills/create" element={<BillEntryForm onSave={() => { }} onCancel={() => { }} />} />
          <Route path="about" element={<Suspense fallback={<PageLoader />}><AboutUs /></Suspense>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {/* Modals outside of Routes to avoid remounting */}
      {showPatientForm && (
        <PatientForm onSave={() => setShowPatientForm(false)} onCancel={() => setShowPatientForm(false)} />
      )}
      {showAppointmentForm && (
        <AppointmentForm onSave={() => setShowAppointmentForm(false)} onCancel={() => setShowAppointmentForm(false)} />
      )}
      {showDoctorForm && (
        <DoctorFormWrapper 
          doctorId={editingDoctorId} 
          onSave={handleCloseDoctorForm} 
          onCancel={handleCloseDoctorForm} 
        />
      )}
      {showBillEntryForm && (
        <BillEntryForm onSave={() => setShowBillEntryForm(false)} onCancel={() => setShowBillEntryForm(false)} />
      )}
      
      {/* Global Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </Router>
  );
}

export default App;
