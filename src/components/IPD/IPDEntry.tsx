import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Calendar,
  Clock,
  User,
  Pill,
  TestTube,
  Stethoscope,
  FileText,
  Save,
  Trash2,
  Activity,
  Bed,
  X,
} from 'lucide-react';
import { Patient, IPDEntry, IPDAdmission, Doctor, Medicine, MedicalTest } from '../../types';

// Mock data
const mockPatient: Patient = {
  id: '1',
  patientId: 'PAT20240001',
  firstName: 'John',
  lastName: 'Smith',
  email: 'john.smith@email.com',
  phone: '+91 98765 43210',
  dateOfBirth: '1985-03-15',
  gender: 'male',
  address: '123 Main St, City, State 12345',
  emergencyContact: 'Jane Smith',
  emergencyPhone: '+91 98765 43211',
  bloodType: 'O+',
  allergies: ['Penicillin'],
  medicalHistory: 'Hypertension',
  documents: [{ id: '1', type: 'aadhar', number: '1234 5678 9012', isVerified: true }],
  createdAt: '2024-01-15T10:00:00Z',
  updatedAt: '2024-01-15T10:00:00Z',
};

const mockAdmission: IPDAdmission = {
  id: 'adm-001',
  patientId: '1',
  primaryDoctorId: '1',
  bedId: 'icu-001',
  bedType: 'icu',
  admissionDate: '2024-01-15',
  admissionType: 'emergency',
  primaryDiagnosis: 'Acute Myocardial Infarction',
  treatmentPlan: 'Cardiac catheterization, medication therapy',
  totalCost: 0,
  status: 'admitted',
  notes: 'Patient stable, monitoring required',
  createdAt: '2024-01-15T08:00:00Z',
  updatedAt: '2024-01-15T08:00:00Z',
  patient: mockPatient,
  primaryDoctor: {
    id: '1',
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'emily.davis@hospital.com',
    phone: '+91 98765 43212',
    specialization: 'Cardiology',
    licenseNumber: 'MD12345',
    department: 'Cardiology',
    experience: 8,
    consultationCharge: 800,
    availability: [],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  bed: {
    id: 'icu-001',
    bedNumber: 'ICU-001',
    ward: 'ICU Ward A',
    patientId: '1',
    status: 'occupied',
    equipment: ['Ventilator', 'Heart Monitor', 'IV Pump'],
    dailyRate: 7000,
    assignedDate: '2024-01-15',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
    patient: mockPatient,
  },
};

const mockDoctors: Doctor[] = [
  {
    id: '1',
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'emily.davis@hospital.com',
    phone: '+91 98765 43212',
    specialization: 'Cardiology',
    licenseNumber: 'MD12345',
    department: 'Cardiology',
    experience: 8,
    consultationCharge: 800,
    availability: [],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    firstName: 'Michael',
    lastName: 'Brown',
    email: 'michael.brown@hospital.com',
    phone: '+91 98765 43213',
    specialization: 'Pulmonology',
    licenseNumber: 'MD23456',
    department: 'Pulmonology',
    experience: 12,
    consultationCharge: 700,
    availability: [],
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-16T14:30:00Z',
  },
];

const mockMedicines: Medicine[] = [
  {
    id: '1',
    name: 'Paracetamol',
    genericName: 'Acetaminophen',
    manufacturer: 'PharmaCorp',
    category: 'Analgesic',
    dosage: '500mg',
    unit: 'Tablet',
    price: 15.0,
    stock: 500,
    minStock: 50,
    expiryDate: '2025-12-31',
    batchNumber: 'PC2024001',
    sgstRate: 9,
    cgstRate: 9,
    igstRate: 18,
    serviceTaxRate: 0,
    description: 'Pain reliever',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
];

const mockTests: MedicalTest[] = [
  {
    id: '1',
    name: 'Complete Blood Count (CBC)',
    category: 'blood',
    description: 'Comprehensive blood analysis',
    price: 1200.0,
    duration: 30,
    preparation: 'No special preparation required',
    department: 'Laboratory',
    phone: '+91 98765 43210',
    documents: [{ id: '1', type: 'aadhar', number: '1234 5678 9012', isVerified: true }],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
];

export default function IPDEntryPage() {
  const { patientId } = useParams();
  const navigate = useNavigate();
  const [admission] = useState<IPDAdmission>(mockAdmission);
  const [entries, setEntries] = useState<IPDEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState<
    'doctor_visit' | 'medication' | 'lab_test' | 'procedure' | 'nursing_note'
  >('doctor_visit');
  const [showEntryForm, setShowEntryForm] = useState(false);

  const [newEntry, setNewEntry] = useState<Partial<IPDEntry>>({
    entryType: 'doctor_visit',
    entryDate: selectedDate,
    entryTime: new Date().toTimeString().slice(0, 5),
    description: '',
    quantity: 1,
    notes: '',
  });

  const tabs = [
    { id: 'doctor_visit', label: 'Doctor Visits', icon: Stethoscope, color: 'blue' },
    { id: 'medication', label: 'Medications', icon: Pill, color: 'green' },
    { id: 'lab_test', label: 'Lab Tests', icon: TestTube, color: 'purple' },
    { id: 'procedure', label: 'Procedures', icon: Activity, color: 'orange' },
    { id: 'nursing_note', label: 'Nursing Notes', icon: FileText, color: 'indigo' },
  ];

  const getEntriesForDateAndType = (date: string, type: string) => {
    return entries.filter((entry) => entry.entryDate === date && entry.entryType === type);
  };

  const handleAddEntry = () => {
    const entry: IPDEntry = {
      id: String(Date.now()),
      patientId: patientId!,
      admissionId: admission.id,
      entryDate: newEntry.entryDate!,
      entryTime: newEntry.entryTime!,
      entryType: newEntry.entryType!,
      description: newEntry.description!,
      quantity: newEntry.quantity,
      dosage: newEntry.dosage,
      frequency: newEntry.frequency,
      duration: newEntry.duration,
      notes: newEntry.notes,
      doctorId: newEntry.doctorId,
      medicineId: newEntry.medicineId,
      testId: newEntry.testId,
      createdBy: 'current-user-id',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setEntries([...entries, entry]);
    setNewEntry({
      entryType: activeTab,
      entryDate: selectedDate,
      entryTime: new Date().toTimeString().slice(0, 5),
      description: '',
      quantity: 1,
      notes: '',
    });
    setShowEntryForm(false);
  };

  const calculateAdmissionDays = () => {
    const admissionDate = new Date(admission.admissionDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - admissionDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getTabColor = (tabId: string) => {
    const tab = tabs.find((t) => t.id === tabId);
    return tab?.color || 'blue';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/patients')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">IPD Entry</h1>
            <p className="text-gray-600">
              In-Patient Department daily entries and care documentation
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate(`/bills/entry?patientId=${patientId}`)}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <FileText className="w-5 h-5" />
          <span>Generate Bill</span>
        </button>
      </div>

      {/* Patient & Admission Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Info */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {admission.patient?.firstName} {admission.patient?.lastName}
              </h3>
              <p className="text-sm text-gray-600">ID: {admission.patient?.patientId}</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Phone:</span> {admission.patient?.phone}
            </p>
            <p>
              <span className="font-medium">Blood Type:</span>{' '}
              <span className="text-red-600 font-medium">{admission.patient?.bloodType}</span>
            </p>
            <p>
              <span className="font-medium">Allergies:</span>{' '}
              {admission.patient?.allergies?.join(', ') || 'None'}
            </p>
          </div>
        </div>

        {/* Admission Info */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <Bed className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Current Admission</h3>
              <p className="text-sm text-gray-600">Day {calculateAdmissionDays()}</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Bed:</span> {admission.bed?.bedNumber} (
              {admission.bed?.ward})
            </p>
            <p>
              <span className="font-medium">Admission Date:</span>{' '}
              {new Date(admission.admissionDate).toLocaleDateString()}
            </p>
            <p>
              <span className="font-medium">Primary Doctor:</span> Dr.{' '}
              {admission.primaryDoctor?.firstName} {admission.primaryDoctor?.lastName}
            </p>
            <p>
              <span className="font-medium">Diagnosis:</span> {admission.primaryDiagnosis}
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Today's Entries</h3>
              <p className="text-sm text-gray-600">{selectedDate}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {getEntriesForDateAndType(selectedDate, 'doctor_visit').length}
              </div>
              <div className="text-xs text-gray-500">Doctor Visits</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {getEntriesForDateAndType(selectedDate, 'medication').length}
              </div>
              <div className="text-xs text-gray-500">Medications</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {getEntriesForDateAndType(selectedDate, 'lab_test').length}
              </div>
              <div className="text-xs text-gray-500">Lab Tests</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {getEntriesForDateAndType(selectedDate, 'procedure').length}
              </div>
              <div className="text-xs text-gray-500">Procedures</div>
            </div>
          </div>
        </div>
      </div>

      {/* Date Selection */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Calendar className="w-5 h-5 text-gray-400" />
            <label className="text-sm font-medium text-gray-700">Select Date:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={admission.admissionDate}
              max={admission.dischargeDate || new Date().toISOString().split('T')[0]}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowEntryForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Entry Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? `border-${tab.color}-500 text-${tab.color}-600`
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span
                  className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.id
                      ? `bg-${tab.color}-100 text-${tab.color}-800`
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {getEntriesForDateAndType(selectedDate, tab.id).length}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Entries Content */}
        <div className="p-6">
          <div className="space-y-4">
            {getEntriesForDateAndType(selectedDate, activeTab).length > 0 ? (
              getEntriesForDateAndType(selectedDate, activeTab).map((entry) => (
                <div key={entry.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-900">{entry.entryTime}</span>
                        {entry.doctor && (
                          <span className="text-sm text-blue-600">
                            Dr. {entry.doctor.firstName} {entry.doctor.lastName}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-900 font-medium mb-1">{entry.description}</p>
                      {entry.dosage && (
                        <p className="text-sm text-gray-600">
                          Dosage: {entry.dosage} | Frequency: {entry.frequency} | Duration:{' '}
                          {entry.duration}
                        </p>
                      )}
                      {entry.quantity && entry.quantity > 1 && (
                        <p className="text-sm text-gray-600">Quantity: {entry.quantity}</p>
                      )}
                      {entry.results && (
                        <p className="text-sm text-gray-600">Results: {entry.results}</p>
                      )}
                      {entry.notes && (
                        <p className="text-sm text-gray-600 mt-2">Notes: {entry.notes}</p>
                      )}
                    </div>
                    <button
                      onClick={() => setEntries(entries.filter((e) => e.id !== entry.id))}
                      className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {tabs.find((t) => t.id === activeTab)?.icon &&
                    React.createElement(tabs.find((t) => t.id === activeTab)!.icon, {
                      className: 'w-6 h-6 text-gray-400',
                    })}
                </div>
                <p className="text-gray-500">
                  No {tabs.find((t) => t.id === activeTab)?.label.toLowerCase()} recorded for{' '}
                  {new Date(selectedDate).toLocaleDateString()}
                </p>
                <button
                  onClick={() => setShowEntryForm(true)}
                  className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Add first entry
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Entry Form Modal */}
      {showEntryForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div
                  className={`w-10 h-10 bg-${getTabColor(activeTab)}-100 rounded-lg flex items-center justify-center`}
                >
                  {tabs.find((t) => t.id === activeTab)?.icon &&
                    React.createElement(tabs.find((t) => t.id === activeTab)!.icon, {
                      className: `w-6 h-6 text-${getTabColor(activeTab)}-600`,
                    })}
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Add {tabs.find((t) => t.id === activeTab)?.label.slice(0, -1)}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {admission.patient?.firstName} {admission.patient?.lastName} -{' '}
                    {new Date(selectedDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowEntryForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={newEntry.entryDate}
                    onChange={(e) => setNewEntry({ ...newEntry, entryDate: e.target.value })}
                    min={admission.admissionDate}
                    max={admission.dischargeDate || new Date().toISOString().split('T')[0]}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                  <input
                    type="time"
                    value={newEntry.entryTime}
                    onChange={(e) => setNewEntry({ ...newEntry, entryTime: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Type-specific fields */}
              {activeTab === 'doctor_visit' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Doctor</label>
                  <select
                    value={newEntry.doctorId || ''}
                    onChange={(e) => {
                      const doctor = mockDoctors.find((d) => d.id === e.target.value);
                      setNewEntry({
                        ...newEntry,
                        doctorId: e.target.value,
                        description: doctor
                          ? `${doctor.specialization} Consultation - Dr. ${doctor.firstName} ${doctor.lastName}`
                          : '',
                      });
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Doctor</option>
                    {mockDoctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        Dr. {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeTab === 'medication' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Medicine</label>
                    <select
                      value={newEntry.medicineId || ''}
                      onChange={(e) => {
                        const medicine = mockMedicines.find((m) => m.id === e.target.value);
                        setNewEntry({
                          ...newEntry,
                          medicineId: e.target.value,
                          description: medicine
                            ? `${medicine.name} ${medicine.dosage} - ${medicine.genericName}`
                            : '',
                        });
                      }}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select Medicine</option>
                      {mockMedicines.map((medicine) => (
                        <option key={medicine.id} value={medicine.id}>
                          {medicine.name} {medicine.dosage} - Stock: {medicine.stock}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                      <input
                        type="text"
                        value={newEntry.dosage || ''}
                        onChange={(e) => setNewEntry({ ...newEntry, dosage: e.target.value })}
                        placeholder="e.g., 1 tablet"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Frequency
                      </label>
                      <input
                        type="text"
                        value={newEntry.frequency || ''}
                        onChange={(e) => setNewEntry({ ...newEntry, frequency: e.target.value })}
                        placeholder="e.g., Twice daily"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        value={newEntry.quantity || 1}
                        onChange={(e) =>
                          setNewEntry({ ...newEntry, quantity: parseInt(e.target.value) })
                        }
                        min="1"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'lab_test' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Test</label>
                  <select
                    value={newEntry.testId || ''}
                    onChange={(e) => {
                      const test = mockTests.find((t) => t.id === e.target.value);
                      setNewEntry({
                        ...newEntry,
                        testId: e.target.value,
                        description: test ? `${test.name} - ${test.department}` : '',
                      });
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Test</option>
                    {mockTests.map((test) => (
                      <option key={test.id} value={test.id}>
                        {test.name} - {test.department} (₹{test.price})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Common fields */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  value={newEntry.description || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                  placeholder="Enter description"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {activeTab === 'lab_test' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Results</label>
                  <textarea
                    value={newEntry.results || ''}
                    onChange={(e) => setNewEntry({ ...newEntry, results: e.target.value })}
                    rows={3}
                    placeholder="Test results (if available)"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={newEntry.notes || ''}
                  onChange={(e) => setNewEntry({ ...newEntry, notes: e.target.value })}
                  rows={3}
                  placeholder="Additional notes or observations"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowEntryForm(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddEntry}
                  disabled={!newEntry.description?.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-4 h-4" />
                  <span>Add Entry</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
