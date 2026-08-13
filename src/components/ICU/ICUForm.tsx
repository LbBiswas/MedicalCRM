import React, { useState } from 'react';
import { X, Save, Activity } from 'lucide-react';
import { ICUBed } from '../../types';

interface ICUFormProps {
  bed?: ICUBed;
  onSave: (bed: Partial<ICUBed>) => void;
  onCancel: () => void;
}

export default function ICUForm({ bed, onSave, onCancel }: ICUFormProps) {
  const [formData, setFormData] = useState({
    bedNumber: bed?.bedNumber || '',
    ward: bed?.ward || '',
    status: bed?.status || 'available',
    equipment: bed?.equipment?.join(', ') || '',
    dailyRate: bed?.dailyRate || 7000,
    patientId: bed?.patientId || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const bedData = {
      ...formData,
      equipment: formData.equipment
        .split(',')
        .map((e) => e.trim())
        .filter((e) => e),
    };

    onSave(bedData);
  };

  const handleChange = (
    e: React.TargetEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'dailyRate' ? Number(value) : value,
    }));
  };

  const wards = [
    'ICU Ward A',
    'ICU Ward B',
    'ICU Ward C',
    'Cardiac ICU',
    'Neuro ICU',
    'Pediatric ICU',
    'Surgical ICU',
    'Medical ICU',
  ];

  const commonEquipment = [
    'Ventilator',
    'Heart Monitor',
    'IV Pump',
    'Defibrillator',
    'Oxygen Supply',
    'Suction Unit',
    'Blood Pressure Monitor',
    'Pulse Oximeter',
    'Infusion Pump',
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {bed ? 'Edit ICU Bed' : 'Add New ICU Bed'}
              </h2>
              <p className="text-sm text-gray-500">
                {bed ? 'Update ICU bed information' : 'Enter ICU bed details'}
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Bed Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bed Number *</label>
                <input
                  type="text"
                  name="bedNumber"
                  value={formData.bedNumber}
                  onChange={handleChange}
                  required
                  placeholder="e.g., ICU-001"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ward *</label>
                <select
                  name="ward"
                  value={formData.ward}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Ward</option>
                  {wards.map((ward) => (
                    <option key={ward} value={ward}>
                      {ward}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status *</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="cleaning">Cleaning</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Daily Rate (₹) *
                </label>
                <input
                  type="number"
                  name="dailyRate"
                  value={formData.dailyRate}
                  onChange={handleChange}
                  required
                  min="0"
                  step="100"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Equipment */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Equipment</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Available Equipment (comma-separated)
              </label>
              <textarea
                name="equipment"
                value={formData.equipment}
                onChange={handleChange}
                rows={3}
                placeholder="e.g., Ventilator, Heart Monitor, IV Pump"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="mt-2">
                <p className="text-xs text-gray-500 mb-2">Common equipment (click to add):</p>
                <div className="flex flex-wrap gap-2">
                  {commonEquipment.map((equipment) => (
                    <button
                      key={equipment}
                      type="button"
                      onClick={() => {
                        const current = formData.equipment
                          ? formData.equipment.split(',').map((e) => e.trim())
                          : [];
                        if (!current.includes(equipment)) {
                          setFormData((prev) => ({
                            ...prev,
                            equipment: prev.equipment
                              ? `${prev.equipment}, ${equipment}`
                              : equipment,
                          }));
                        }
                      }}
                      className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded transition-colors"
                    >
                      {equipment}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Patient Assignment (if occupied) */}
          {formData.status === 'occupied' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Patient Assignment</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Patient ID</label>
                <input
                  type="text"
                  name="patientId"
                  value={formData.patientId}
                  onChange={handleChange}
                  placeholder="Enter patient ID"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>{bed ? 'Update Bed' : 'Add Bed'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
