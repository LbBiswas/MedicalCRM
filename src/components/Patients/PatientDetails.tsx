import React, { useState } from 'react';
import { X, User, Phone, Mail, MapPin, Heart, Calendar, FileText, Pill, TestTube, Bed, Stethoscope, Activity, Clock, AlertTriangle } from 'lucide-react';
import { Patient, MedicalRecord, Appointment, Bill, TestOrder } from '../../types';

interface PatientDetailsProps {
  patient: any;
  documents?: any[];
  isLoading?: boolean;
  isError?: boolean;
  onClose: () => void;
}

// Mock comprehensive patient data
const mockPatientHistory = {
  medicalRecords: [
    {
      id: '1',
      date: '2024-01-20',
      doctor: 'Dr. Emily Davis',
      specialization: 'Cardiology',
      diagnosis: 'Hypertension Stage 1',
      treatment: 'Lifestyle modifications, ACE inhibitor prescribed',
      prescription: 'Lisinopril 10mg once daily',
      notes: 'Patient advised on diet and exercise',
      type: 'OPD'
    },
    {
      id: '2',
      date: '2024-01-15',
      doctor: 'Dr. Sarah Johnson',
      specialization: 'Neurology',
      diagnosis: 'Migraine with Aura',
      treatment: 'Preventive medication, lifestyle counseling',
      prescription: 'Sumatriptan 50mg PRN, Propranolol 40mg BD',
      notes: 'Trigger identification discussed',
      type: 'OPD'
    }
  ],
  appointments: [
    {
      id: '1',
      date: '2024-01-25',
      time: '10:00 AM',
      doctor: 'Dr. Emily Davis',
      specialization: 'Cardiology',
      reason: 'Follow-up consultation',
      status: 'scheduled',
      type: 'OPD'
    },
    {
      id: '2',
      date: '2024-01-20',
      time: '2:30 PM',
      doctor: 'Dr. Emily Davis',
      specialization: 'Cardiology',
      reason: 'Regular checkup',
      status: 'completed',
      type: 'OPD'
    }
  ],
  labTests: [
    {
      id: '1',
      date: '2024-01-20',
      testName: 'Complete Blood Count (CBC)',
      department: 'Laboratory',
      status: 'completed',
      results: 'Normal values within reference range',
      orderedBy: 'Dr. Emily Davis'
    },
    {
      id: '2',
      date: '2024-01-18',
      testName: 'Lipid Profile',
      department: 'Laboratory',
      status: 'completed',
      results: 'Cholesterol slightly elevated - 220 mg/dL',
      orderedBy: 'Dr. Emily Davis'
    }
  ],
  medications: [
    {
      id: '1',
      date: '2024-01-20',
      medicineName: 'Lisinopril 10mg',
      dosage: '1 tablet daily',
      duration: '30 days',
      prescribedBy: 'Dr. Emily Davis',
      status: 'active'
    },
    {
      id: '2',
      date: '2024-01-15',
      medicineName: 'Sumatriptan 50mg',
      dosage: 'As needed for migraine',
      duration: '10 tablets',
      prescribedBy: 'Dr. Sarah Johnson',
      status: 'completed'
    }
  ],
  admissions: [
    {
      id: '1',
      admissionDate: '2024-01-10',
      dischargeDate: '2024-01-13',
      ward: 'General Ward A',
      bedNumber: 'GW-101',
      admissionType: 'IPD',
      primaryDoctor: 'Dr. Michael Brown',
      diagnosis: 'Pneumonia',
      treatment: 'Antibiotic therapy, respiratory support',
      medications: [
        { name: 'Azithromycin 500mg', dosage: '1 tablet daily', duration: '5 days' },
        { name: 'Salbutamol Inhaler', dosage: '2 puffs q6h', duration: '7 days' }
      ],
      tests: [
        { name: 'Chest X-Ray', date: '2024-01-10', result: 'Bilateral infiltrates' },
        { name: 'CBC', date: '2024-01-11', result: 'Elevated WBC count' },
        { name: 'Blood Culture', date: '2024-01-10', result: 'Negative' }
      ],
      totalCost: 45000,
      status: 'discharged'
    }
  ],
  bills: [
    {
      id: '1',
      billNumber: 'BILL-2024-001',
      date: '2024-01-20',
      amount: 1430,
      status: 'paid',
      items: ['Cardiology Consultation', 'ECG Test']
    },
    {
      id: '2',
      billNumber: 'BILL-2024-002',
      date: '2024-01-13',
      amount: 45000,
      status: 'paid',
      items: ['IPD Charges', 'Medications', 'Lab Tests']
    }
  ]
};

export default function PatientDetails({ patient, documents, isLoading, isError, onClose, ...rest }: any) {
  const [activeTab, setActiveTab] = useState<'overview' | 'medical' | 'appointments' | 'tests' | 'medications' | 'admissions' | 'bills'>('overview');

  if (rest && rest.message && rest.success === false) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <h2 className="text-lg font-bold text-gray-900">Patient Details</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="p-6 text-center text-red-600 font-semibold">{rest.message}</div>
        </div>
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl p-8">Loading patient details...</div>
      </div>
    );
  }
  if (isError || !patient) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl p-8 text-red-500">Failed to load patient details.</div>
      </div>
    );
  }

  const history = mockPatientHistory;

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': case 'paid': case 'discharged': case 'active': return 'bg-green-100 text-green-800';
      case 'scheduled': case 'pending': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'medical', label: 'Medical Records', icon: FileText },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'tests', label: 'Lab Tests', icon: TestTube },
    { id: 'medications', label: 'Medications', icon: Pill },
    { id: 'admissions', label: 'Admissions', icon: Bed },
    { id: 'bills', label: 'Bills', icon: FileText },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {patient.firstName} {patient.lastName}
              </h2>
              <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                <span>ID: <span className="font-mono text-blue-600">{patient.patientId}</span></span>
                <span>Age: {calculateAge(patient.dateOfBirth)} years</span>
                <span>Blood Type: <span className="font-medium text-red-600">{patient.bloodType}</span></span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 bg-white">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{patient.email}</span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{patient.phone}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{patient.address}</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      <span>DOB: {new Date(patient.dateOfBirth).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Medical Information</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center">
                      <Heart className="w-4 h-4 mr-2 text-red-500" />
                      <span>Blood Type: <span className="font-medium">{patient.bloodType}</span></span>
                    </div>
                    <div>
                      <span className="font-medium">Allergies:</span>
                      <div className="mt-1">
                        {(() => {
                          let allergies: string[] = [];
                          if (Array.isArray(patient.allergies)) {
                            allergies = patient.allergies;
                          } else if (typeof patient.allergies === 'string') {
                            allergies = patient.allergies.split(',').map((a: string) => a.trim()).filter(Boolean);
                          }
                          return allergies.length ? (
                            allergies.map((allergy, index) => (
                              <span key={index} className="inline-block bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs mr-1 mb-1">
                                {allergy}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-500">None</span>
                          );
                        })()}
                      </div>
                    </div>
                    <div>
                      <span className="font-medium">Medical History:</span>
                      <p className="mt-1 text-gray-700">{patient.medicalHistory || 'None'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="bg-yellow-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Emergency Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Contact Name:</span>
                    <p className="text-gray-700">{patient.emergencyContact}</p>
                  </div>
                  <div>
                    <span className="font-medium">Contact Phone:</span>
                    <p className="text-gray-700">{patient.emergencyPhone}</p>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div className="bg-blue-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Identity Documents</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {patient.documents?.map((doc) => (
                    <div key={doc.id} className="bg-white rounded-lg p-4 border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">{doc.type.toUpperCase()}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          doc.isVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {doc.isVerified ? 'Verified' : 'Invalid'}
                        </span>
                      </div>
                      <p className="text-sm font-mono text-gray-700">{doc.number}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'medical' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Medical Records</h3>
              {history.medicalRecords.map((record) => (
                <div key={record.id} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <FileText className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{record.diagnosis}</h4>
                        <p className="text-sm text-gray-600">{record.doctor} - {record.specialization}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">{new Date(record.date).toLocaleDateString()}</div>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(record.type.toLowerCase())}`}>
                        {record.type}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Treatment:</span>
                      <p className="text-gray-600 mt-1">{record.treatment}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Prescription:</span>
                      <p className="text-gray-600 mt-1">{record.prescription}</p>
                    </div>
                  </div>
                  {record.notes && (
                    <div className="mt-4 text-sm">
                      <span className="font-medium text-gray-700">Notes:</span>
                      <p className="text-gray-600 mt-1">{record.notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Appointments</h3>
              {history.appointments.map((appointment) => (
                <div key={appointment.id} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{appointment.reason}</h4>
                        <p className="text-sm text-gray-600">{appointment.doctor} - {appointment.specialization}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                      </div>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'tests' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Laboratory Tests</h3>
              {history.labTests.map((test) => (
                <div key={test.id} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                        <TestTube className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{test.testName}</h4>
                        <p className="text-sm text-gray-600">Ordered by: {test.orderedBy}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">{new Date(test.date).toLocaleDateString()}</div>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(test.status)}`}>
                        {test.status}
                      </span>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <span className="font-medium text-gray-700">Results:</span>
                    <p className="text-gray-600 mt-1">{test.results}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'medications' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Medications</h3>
              {history.medications.map((medication) => (
                <div key={medication.id} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <Pill className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{medication.medicineName}</h4>
                        <p className="text-sm text-gray-600">Prescribed by: {medication.prescribedBy}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">{new Date(medication.date).toLocaleDateString()}</div>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(medication.status)}`}>
                        {medication.status}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Dosage:</span>
                      <p className="text-gray-600">{medication.dosage}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Duration:</span>
                      <p className="text-gray-600">{medication.duration}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'admissions' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Hospital Admissions (IPD)</h3>
              {history.admissions.map((admission) => (
                <div key={admission.id} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                        <Bed className="w-6 h-6 text-red-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900 text-lg">{admission.diagnosis}</h4>
                        <p className="text-sm text-gray-600">Primary Doctor: {admission.primaryDoctor}</p>
                        <p className="text-sm text-gray-600">{admission.ward} - Bed {admission.bedNumber}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(admission.status)}`}>
                        {admission.status.toUpperCase()}
                      </span>
                      <div className="text-sm text-gray-600 mt-2">
                        Total Cost: <span className="font-medium text-green-600">₹{admission.totalCost.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Admission Dates */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-900">Admission Date</span>
                      </div>
                      <p className="text-sm text-blue-800 mt-1">{new Date(admission.admissionDate).toLocaleDateString()}</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-900">Discharge Date</span>
                      </div>
                      <p className="text-sm text-green-800 mt-1">{new Date(admission.dischargeDate).toLocaleDateString()}</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-900">Duration</span>
                      </div>
                      <p className="text-sm text-purple-800 mt-1">
                        {Math.ceil((new Date(admission.dischargeDate).getTime() - new Date(admission.admissionDate).getTime()) / (1000 * 60 * 60 * 24))} days
                      </p>
                    </div>
                  </div>

                  {/* Treatment */}
                  <div className="mb-6">
                    <h5 className="font-medium text-gray-900 mb-2">Treatment Plan</h5>
                    <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{admission.treatment}</p>
                  </div>

                  {/* Medications during admission */}
                  <div className="mb-6">
                    <h5 className="font-medium text-gray-900 mb-3 flex items-center">
                      <Pill className="w-4 h-4 mr-2" />
                      Medications During Admission
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {admission.medications.map((med, index) => (
                        <div key={index} className="bg-green-50 rounded-lg p-3">
                          <div className="font-medium text-green-900">{med.name}</div>
                          <div className="text-sm text-green-700">Dosage: {med.dosage}</div>
                          <div className="text-sm text-green-700">Duration: {med.duration}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tests during admission */}
                  <div>
                    <h5 className="font-medium text-gray-900 mb-3 flex items-center">
                      <TestTube className="w-4 h-4 mr-2" />
                      Tests During Admission
                    </h5>
                    <div className="space-y-3">
                      {admission.tests.map((test, index) => (
                        <div key={index} className="bg-purple-50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-purple-900">{test.name}</span>
                            <span className="text-sm text-purple-700">{new Date(test.date).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm text-purple-800">Result: {test.result}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'bills' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Billing History</h3>
              {history.bills.map((bill) => (
                <div key={bill.id} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{bill.billNumber}</h4>
                        <p className="text-sm text-gray-600">Items: {bill.items.join(', ')}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">₹{bill.amount.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">{new Date(bill.date).toLocaleDateString()}</div>
                      <span className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(bill.status)}`}>
                        {bill.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
