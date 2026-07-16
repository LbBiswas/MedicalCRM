import React, { useState } from 'react';
import { Plus, Search, Filter, FileText, User, Calendar, Stethoscope, Eye, Edit, Trash2 } from 'lucide-react';
import { MedicalRecord } from '../../types';
import MedicalRecordForm from './MedicalRecordForm';

// Mock data
const mockMedicalRecords: MedicalRecord[] = [
  {
    id: '1',
    patientId: '1',
    doctorId: '1',
    appointmentId: '1',
    diagnosis: 'Hypertension Stage 1',
    treatment: 'Lifestyle modifications, ACE inhibitor prescribed',
    prescription: 'Lisinopril 10mg once daily, follow-up in 4 weeks',
    notes: 'Patient advised on diet and exercise. Blood pressure monitoring recommended.',
    recordDate: '2024-01-20',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z',
    patient: {
      id: '1',
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@email.com',
      phone: '+1 (555) 123-4567',
      dateOfBirth: '1985-03-15',
      gender: 'male',
      address: '123 Main St',
      emergencyContact: 'Jane Smith',
      emergencyPhone: '+1 (555) 987-6543',
      bloodType: 'O+',
      allergies: ['Penicillin'],
      medicalHistory: 'Hypertension',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    doctor: {
      id: '1',
      firstName: 'Emily',
      lastName: 'Davis',
      email: 'emily.davis@hospital.com',
      phone: '+1 (555) 234-5678',
      specialization: 'Cardiology',
      licenseNumber: 'MD12345',
      department: 'Cardiology',
      experience: 8,
      availability: [],
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
  },
  {
    id: '2',
    patientId: '2',
    doctorId: '2',
    diagnosis: 'Asthma Exacerbation',
    treatment: 'Bronchodilator therapy, corticosteroids',
    prescription: 'Albuterol inhaler 2 puffs q4h PRN, Prednisone 20mg daily x 5 days',
    notes: 'Patient responded well to treatment. Advised to avoid known triggers.',
    recordDate: '2024-01-18',
    createdAt: '2024-01-18T14:30:00Z',
    updatedAt: '2024-01-18T14:30:00Z',
    patient: {
      id: '2',
      firstName: 'Maria',
      lastName: 'Garcia',
      email: 'maria.garcia@email.com',
      phone: '+1 (555) 234-5678',
      dateOfBirth: '1992-07-22',
      gender: 'female',
      address: '456 Oak Ave',
      emergencyContact: 'Carlos Garcia',
      emergencyPhone: '+1 (555) 876-5432',
      bloodType: 'A-',
      allergies: ['Latex'],
      medicalHistory: 'Asthma',
      createdAt: '2024-01-16T14:30:00Z',
      updatedAt: '2024-01-16T14:30:00Z',
    },
    doctor: {
      id: '2',
      firstName: 'Michael',
      lastName: 'Brown',
      email: 'michael.brown@hospital.com',
      phone: '+1 (555) 345-6789',
      specialization: 'Pulmonology',
      licenseNumber: 'MD23456',
      department: 'Pulmonology',
      experience: 12,
      availability: [],
      createdAt: '2024-01-16T14:30:00Z',
      updatedAt: '2024-01-16T14:30:00Z',
    },
  },
];

export default function MedicalRecordsList() {
  const [records] = useState<MedicalRecord[]>(mockMedicalRecords);
  const [searchTerm, setSearchTerm] = useState('');
  const [patientFilter, setPatientFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [showRecordForm, setShowRecordForm] = useState(false);

  const filteredRecords = records.filter(record => {
    const matchesSearch = 
      record.patient?.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.patient?.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.doctor?.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.doctor?.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.diagnosis.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPatient = patientFilter === 'all' || record.patientId === patientFilter;
    const matchesDate = !dateFilter || record.recordDate === dateFilter;
    
    return matchesSearch && matchesPatient && matchesDate;
  });

  const uniquePatients = Array.from(new Set(records.map(r => r.patientId)))
    .map(id => records.find(r => r.patientId === id)?.patient)
    .filter(Boolean);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medical Records</h1>
          <p className="text-gray-600">Patient medical history and treatment records</p>
        </div>
        <button
          onClick={() => setShowRecordForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>New Record</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient, doctor, or diagnosis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={patientFilter}
                onChange={(e) => setPatientFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Patients</option>
                {uniquePatients.map(patient => (
                  <option key={patient?.id} value={patient?.id}>
                    {patient?.firstName} {patient?.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Records List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Doctor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Diagnosis
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {record.patient?.firstName} {record.patient?.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {record.patient?.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Stethoscope className="w-4 h-4 text-blue-500 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          Dr. {record.doctor?.firstName} {record.doctor?.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{record.doctor?.specialization}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 font-medium">{record.diagnosis}</div>
                    <div className="text-sm text-gray-500 mt-1 max-w-xs truncate">
                      {record.treatment}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(record.recordDate).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => setSelectedRecord(record)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                        title="Edit Record"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                        title="Delete Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredRecords.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-500">No medical records found matching your criteria.</div>
          </div>
        )}
      </div>

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Medical Record Details</h2>
                  <p className="text-sm text-gray-500">
                    {selectedRecord.patient?.firstName} {selectedRecord.patient?.lastName} - {new Date(selectedRecord.recordDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Patient Information</h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Name:</span> {selectedRecord.patient?.firstName} {selectedRecord.patient?.lastName}</p>
                    <p><span className="font-medium">Email:</span> {selectedRecord.patient?.email}</p>
                    <p><span className="font-medium">Phone:</span> {selectedRecord.patient?.phone}</p>
                    <p><span className="font-medium">Blood Type:</span> {selectedRecord.patient?.bloodType}</p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Doctor Information</h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Doctor:</span> Dr. {selectedRecord.doctor?.firstName} {selectedRecord.doctor?.lastName}</p>
                    <p><span className="font-medium">Specialization:</span> {selectedRecord.doctor?.specialization}</p>
                    <p><span className="font-medium">Department:</span> {selectedRecord.doctor?.department}</p>
                    <p><span className="font-medium">License:</span> {selectedRecord.doctor?.licenseNumber}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Medical Details</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedRecord.diagnosis}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Treatment</label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedRecord.treatment}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prescription</label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedRecord.prescription}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedRecord.notes}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Medical Record Form */}
      {showRecordForm && (
        <MedicalRecordForm
          onSave={() => setShowRecordForm(false)}
          onCancel={() => setShowRecordForm(false)}
        />
      )}
    </div>
  );
}
