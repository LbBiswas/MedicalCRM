import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Activity,
  User,
  Calendar,
  Edit,
  Trash2,
  CheckCircle,
} from 'lucide-react';
import { ICUBed } from '../../types';

import ICUForm from './ICUForm';

// Mock data
const mockICUBeds: ICUBed[] = [
  {
    id: '1',
    bedNumber: 'ICU-001',
    ward: 'ICU Ward A',
    patientId: '1',
    status: 'occupied',
    equipment: ['Ventilator', 'Heart Monitor', 'IV Pump'],
    dailyRate: 7000,
    assignedDate: '2024-01-15',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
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
  },
  {
    id: '2',
    bedNumber: 'ICU-002',
    ward: 'ICU Ward A',
    status: 'available',
    equipment: ['Ventilator', 'Heart Monitor', 'Defibrillator'],
    dailyRate: 7000,
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-16T14:30:00Z',
  },
  {
    id: '3',
    bedNumber: 'ICU-003',
    ward: 'ICU Ward B',
    status: 'maintenance',
    equipment: ['Ventilator', 'Heart Monitor'],
    dailyRate: 7000,
    createdAt: '2024-01-17T09:00:00Z',
    updatedAt: '2024-01-17T09:00:00Z',
  },
];

export default function ICUList() {
  const [beds] = useState<ICUBed[]>(mockICUBeds);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [wardFilter, setWardFilter] = useState('all');
  const [showICUForm, setShowICUForm] = useState(false);

  const filteredBeds = beds.filter((bed) => {
    const matchesSearch =
      bed.bedNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bed.ward.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bed.patient?.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bed.patient?.lastName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || bed.status === statusFilter;
    const matchesWard = wardFilter === 'all' || bed.ward === wardFilter;

    return matchesSearch && matchesStatus && matchesWard;
  });

  const wards = Array.from(new Set(beds.map((b) => b.ward)));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'occupied':
        return 'bg-red-100 text-red-800';
      case 'available':
        return 'bg-green-100 text-green-800';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
      case 'cleaning':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateDays = (assignedDate: string) => {
    const assigned = new Date(assignedDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - assigned.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ICU Management</h1>
          <p className="text-gray-600">Manage intensive care unit beds and patient assignments</p>
        </div>
        <button
          onClick={() => setShowICUForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add ICU Bed</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Beds</p>
              <p className="text-2xl font-bold text-gray-900">{beds.length}</p>
            </div>
            <Activity className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Occupied</p>
              <p className="text-2xl font-bold text-red-600">
                {beds.filter((b) => b.status === 'occupied').length}
              </p>
            </div>
            <User className="w-8 h-8 text-red-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Available</p>
              <p className="text-2xl font-bold text-green-600">
                {beds.filter((b) => b.status === 'available').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Occupancy Rate</p>
              <p className="text-2xl font-bold text-blue-600">
                {Math.round(
                  (beds.filter((b) => b.status === 'occupied').length / beds.length) * 100
                )}
                %
              </p>
            </div>
            <Activity className="w-8 h-8 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by bed number, ward, or patient name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="occupied">Occupied</option>
                <option value="available">Available</option>
                <option value="maintenance">Maintenance</option>
                <option value="cleaning">Cleaning</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={wardFilter}
                onChange={(e) => setWardFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Wards</option>
                {wards.map((ward) => (
                  <option key={ward} value={ward}>
                    {ward}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ICU Beds Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Bed Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Equipment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration/Rate
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBeds.map((bed) => (
                <tr key={bed.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <Activity className="w-5 h-5 text-red-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{bed.bedNumber}</div>
                        <div className="text-sm text-gray-500">{bed.ward}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {bed.patient ? (
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {bed.patient.firstName} {bed.patient.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{bed.patient.phone}</div>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">No patient assigned</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(bed.status)}`}
                    >
                      {bed.status.replace('-', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {bed.equipment.map((item, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {bed.assignedDate && (
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                          {calculateDays(bed.assignedDate)} days
                        </div>
                      )}
                      <div className="text-sm text-gray-500">₹{bed.dailyRate}/day</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      {bed.status === 'occupied' && (
                        <button
                          className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                          title="Discharge Patient"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      {bed.status === 'available' && (
                        <button
                          className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                          title="Assign Patient"
                        >
                          <User className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                        title="Edit Bed"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                        title="Delete Bed"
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

        {filteredBeds.length === 0 && (
          <div className="text-center py-12">
            <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-500">No ICU beds found matching your criteria.</div>
          </div>
        )}
      </div>

      {/* ICU Form */}
      {showICUForm && (
        <ICUForm onSave={() => setShowICUForm(false)} onCancel={() => setShowICUForm(false)} />
      )}
    </div>
  );
}
