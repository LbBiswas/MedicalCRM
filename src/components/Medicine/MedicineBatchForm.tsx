import React, { useState } from 'react';
import { X, Save, Package, AlertTriangle } from 'lucide-react';
import { MedicineBatch } from '../../types';

interface MedicineBatchFormProps {
  batch?: MedicineBatch;
  medicineId: string;
  medicineName: string;
  onSave: (batch: Partial<MedicineBatch>) => void;
  onCancel: () => void;
}

export default function MedicineBatchForm({ batch, medicineId, medicineName, onSave, onCancel }: MedicineBatchFormProps) {
  const [formData, setFormData] = useState({
    medicineId: batch?.medicineId || medicineId,
    batchNumber: batch?.batchNumber || '',
    manufacturingDate: batch?.manufacturingDate || '',
    expiryDate: batch?.expiryDate || '',
    quantity: batch?.quantity || 0,
    costPrice: batch?.costPrice || 0,
    sellingPrice: batch?.sellingPrice || 0,
    sgstRate: batch?.sgstRate || 9,
    cgstRate: batch?.cgstRate || 9,
    igstRate: batch?.igstRate || 18,
    serviceTaxRate: batch?.serviceTaxRate || 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const expiryDate = new Date(formData.expiryDate);
    const today = new Date();
    const isExpired = expiryDate < today;
    
    const batchData = {
      ...formData,
      isExpired,
    };
    
    onSave(batchData);
  };

  const handleChange = (e: React.TargetEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: ['quantity', 'costPrice', 'sellingPrice', 'sgstRate', 'cgstRate', 'igstRate', 'serviceTaxRate'].includes(name) 
        ? Number(value) : value 
    }));
  };

  const isExpired = formData.expiryDate && new Date(formData.expiryDate) < new Date();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {batch ? 'Edit Medicine Batch' : 'Add New Medicine Batch'}
              </h2>
              <p className="text-sm text-gray-500">
                Medicine: {medicineName}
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
          {/* Batch Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Batch Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Batch Number *
                </label>
                <input
                  type="text"
                  name="batchNumber"
                  value={formData.batchNumber}
                  onChange={handleChange}
                  required
                  placeholder="e.g., BATCH2024001"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity *
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                  min="1"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Manufacturing Date *
                </label>
                <input
                  type="date"
                  name="manufacturingDate"
                  value={formData.manufacturingDate}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date *
                </label>
                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleChange}
                  required
                  className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isExpired ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {isExpired && (
                  <div className="flex items-center mt-1 text-red-600">
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    <span className="text-xs">This batch is expired</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cost Price (₹) *
                </label>
                <input
                  type="number"
                  name="costPrice"
                  value={formData.costPrice}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Selling Price (₹) *
                </label>
                <input
                  type="number"
                  name="sellingPrice"
                  value={formData.sellingPrice}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Tax Rates */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Tax Rates (Current Batch)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SGST Rate (%) *
                </label>
                <input
                  type="number"
                  name="sgstRate"
                  value={formData.sgstRate}
                  onChange={handleChange}
                  required
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CGST Rate (%) *
                </label>
                <input
                  type="number"
                  name="cgstRate"
                  value={formData.cgstRate}
                  onChange={handleChange}
                  required
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  IGST Rate (%) *
                </label>
                <input
                  type="number"
                  name="igstRate"
                  value={formData.igstRate}
                  onChange={handleChange}
                  required
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Tax Rate (%) *
                </label>
                <input
                  type="number"
                  name="serviceTaxRate"
                  value={formData.serviceTaxRate}
                  onChange={handleChange}
                  required
                  min="0"
                  max="100"
                  step="0.1"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Important:</strong> Tax rates are locked per batch. If tax rates change in the future, 
                new batches will use the updated rates while existing batches maintain their original rates.
              </p>
            </div>
          </div>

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
              <span>{batch ? 'Update Batch' : 'Add Batch'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}