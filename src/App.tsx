import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import MainLayout from './components/MainLayout';
import Dashboard from './components/Dashboard/Dashboard';
// import Test from './components/Test/Test';
import PatientList from './components/Patients/PatientList';
import PatientForm from './components/Patients/PatientForm';
import AppointmentPage from './components/Appointments/AppointmentPage';
import AppointmentForm from './components/Appointments/AppointmentForm';
import MedicalRecordsList from './components/MedicalRecords/MedicalRecordsList';
import DepartmentList from './components/Departments/DepartmentList';
import MedicineList from './components/Medicine/MedicineList';
import ICUList from './components/ICU/ICUList';
import NonICUList from './components/NonICU/NonICUList';
import MedicalTestList from './components/MedicalTests/MedicalTestList';
import BillList from './components/Bills/BillList';
import BillEntryPage from './components/Bills/BillEntryPage';
import BillEntryForm from './components/Bills/BillEntryForm';
import AboutUs from './components/AboutUs/AboutUs';
import DoctorList from './components/Doctors/DoctorList';
import DoctorForm from './components/Doctors/DoctorForm';
import IPDEntry from './components/IPD/IPDEntry';
import { useQuery } from '@tanstack/react-query';
import { getDoctor } from './services/api';
import LoginPage from './components/Auth/LoginPage';
import { useAuth } from './context/useAuth';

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
          <Route index  element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="patients" element={<PatientList onAddPatient={() => setShowPatientForm(true)} onPatientSelect={() => undefined} />} />
          <Route path="patients/:patientId/ipd-entry" element={<IPDEntry />} />
          <Route path="appointments" element={<AppointmentPage onAddAppointment={() => setShowAppointmentForm(true)} />} />
          <Route path="medical-records" element={<MedicalRecordsList onAddRecord={() => { }} />} />
          <Route path="doctors" element={<DoctorList onAddDoctor={() => setShowDoctorForm(true)} onEditDoctor={handleEditDoctor} />} />
          <Route path="departments" element={<DepartmentList onAddDepartment={() => { }} />} />
          <Route path="medicines" element={<MedicineList onAddMedicine={() => { }} />} />
          <Route path="icu" element={<ICUList />} />
          <Route path="non-icu" element={<NonICUList />} />
          <Route path="medical-tests" element={<MedicalTestList />} />
          <Route path="bills" element={<BillList />} />
          <Route path="bills/entry" element={<BillEntryPage />} />
          <Route path="bills/create" element={<BillEntryForm onSave={() => { }} onCancel={() => { }} />} />
          <Route path="about" element={<AboutUs />} />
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
