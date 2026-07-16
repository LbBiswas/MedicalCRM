import React, { useState } from 'react';
import { X, Save, Plus, Trash2, Receipt } from 'lucide-react';
import { Bill, BillItem } from '../../types';
import { calculateTax, calculateBillTotals } from '../../utils/taxCalculations';

interface BillFormProps {
  bill?: Bill;
  onSave: (bill: Partial<Bill>) => void;
  onCancel: () => void;
}

export default function BillForm({ bill, onSave, onCancel }: BillFormProps) {
  const [formData, setFormData] = useState({
    patientId: bill?.patientId || '',
    billNumber: bill?.billNumber || `BILL-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
    status: bill?.status || 'draft',
    billDate: bill?.billDate || new Date().toISOString().split('T')[0],
    dueDate: bill?.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    discount: bill?.discount || 0,
    discountType: bill?.discountType || 'amount',
    notes: bill?.notes || '',
  });

  const [isInterState, setIsInterState] = useState(false);

  const [items, setItems] = useState<BillItem[]>(bill?.items || [
    {
      id: '1',
      type: 'consultation',
      description: '',
      quantity: 1,
      unitPrice: 0,
      sgstRate: 9,
      cgstRate: 9,
      igstRate: 18,
      serviceTaxRate: 0,
      sgstAmount: 0,
      cgstAmount: 0,
      igstAmount: 0,
      serviceTaxAmount: 0,
      totalPrice: 0,
      date: new Date().toISOString().split('T')[0],
    }
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const billTotals = calculateBillTotals(items, formData.discount, formData.discountType, isInterState);
    
    const billData = {
      ...formData,
      items,
      subtotal: billTotals.subtotal,
      totalSgst: billTotals.totalSgst,
      totalCgst: billTotals.totalCgst,
      totalIgst: billTotals.totalIgst,
      totalServiceTax: billTotals.totalServiceTax,
      totalTax: billTotals.totalTax,
      totalAmount: billTotals.totalAmount,
      paidAmount: 0,
      balanceAmount: billTotals.totalAmount,
    };
    
    onSave(billData);
  };

  const handleChange = (e: React.TargetEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'discount' ? Number(value) : value 
    }));
  };

  const handleItemChange = (index: number, field: keyof BillItem, value: string | number) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'unitPrice' || field.includes('Rate')) {
      const item = updatedItems[index];
      const baseAmount = item.quantity * item.unitPrice;
      
      const taxResult = calculateTax(
        baseAmount,
        {
          sgstRate: item.sgstRate,
          cgstRate: item.cgstRate,
          igstRate: item.igstRate,
          serviceTaxRate: item.serviceTaxRate,
        },
        isInterState
      );
      
      updatedItems[index] = {
        ...item,
        sgstAmount: taxResult.sgstAmount,
        cgstAmount: taxResult.cgstAmount,
        igstAmount: taxResult.igstAmount,
        serviceTaxAmount: taxResult.serviceTaxAmount,
        totalPrice: taxResult.totalAmount,
      };
    }
    
    setItems(updatedItems);
  };

  const addItem = () => {
    const newItem: BillItem = {
      id: String(Date.now()),
      type: 'other',
      description: '',
      quantity: 1,
      unitPrice: 0,
      sgstRate: 9,
      cgstRate: 9,
      igstRate: 18,
      serviceTaxRate: 0,
      sgstAmount: 0,
      cgstAmount: 0,
      igstAmount: 0,
      serviceTaxAmount: 0,
      totalPrice: 0,
      date: new Date().toISOString().split('T')[0],
    };
    setItems([...items, newItem]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const billTotals = calculateBillTotals(items, formData.discount, formData.discountType, isInterState);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Receipt className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {bill ? 'Edit Bill' : 'Create New Bill'}
              </h2>
              <p className="text-sm text-gray-500">
                {bill ? 'Update bill information' : 'Enter bill details and items'}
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
          {/* Bill Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Bill Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bill Number *
                </label>
                <input
                  type="text"
                  name="billNumber"
                  value={formData.billNumber}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Patient ID *
                </label>
                <input
                  type="text"
                  name="patientId"
                  value={formData.patientId}
                  onChange={handleChange}
                  required
                  placeholder="Search by Patient ID, Phone, or Document"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="draft">Draft</option>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="partially-paid">Partially Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transaction Type
                </label>
                <select
                  value={isInterState ? 'interstate' : 'intrastate'}
                  onChange={(e) => setIsInterState(e.target.value === 'interstate')}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="intrastate">Intra-State (SGST + CGST)</option>
                  <option value="interstate">Inter-State (IGST)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bill Date *
                </label>
                <input
                  type="date"
                  name="billDate"
                  value={formData.billDate}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date *
                </label>
                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Discount
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    name="discount"
                    value={formData.discount}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <select
                    name="discountType"
                    value={formData.discountType}
                    onChange={handleChange}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="amount">₹</option>
                    <option value="percentage">%</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Bill Items */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Bill Items</h3>
              <button
                type="button"
                onClick={addItem}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg flex items-center space-x-1 text-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Item</span>
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Unit Price</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Tax Rates</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {items.map((item, index) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2">
                        <select
                          value={item.type}
                          onChange={(e) => handleItemChange(index, 'type', e.target.value)}
                          className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="consultation">Consultation</option>
                          <option value="medicine">Medicine</option>
                          <option value="test">Test</option>
                          <option value="bed">Bed</option>
                          <option value="procedure">Procedure</option>
                          <option value="other">Other</option>
                        </select>
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                          className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Item description"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                          min="1"
                          className="w-20 border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          value={item.unitPrice}
                          onChange={(e) => handleItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                          min="0"
                          step="0.01"
                          className="w-24 border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <div className="space-y-1">
                          {isInterState ? (
                            <div className="flex items-center space-x-1">
                              <span className="text-xs text-gray-500">IGST:</span>
                              <input
                                type="number"
                                value={item.igstRate}
                                onChange={(e) => handleItemChange(index, 'igstRate', parseFloat(e.target.value) || 0)}
                                min="0"
                                max="100"
                                step="0.1"
                                className="w-16 border border-gray-300 rounded px-1 py-0.5 text-xs focus:ring-1 focus:ring-blue-500"
                              />
                              <span className="text-xs">%</span>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center space-x-1">
                                <span className="text-xs text-gray-500">SGST:</span>
                                <input
                                  type="number"
                                  value={item.sgstRate}
                                  onChange={(e) => handleItemChange(index, 'sgstRate', parseFloat(e.target.value) || 0)}
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  className="w-16 border border-gray-300 rounded px-1 py-0.5 text-xs focus:ring-1 focus:ring-blue-500"
                                />
                                <span className="text-xs">%</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <span className="text-xs text-gray-500">CGST:</span>
                                <input
                                  type="number"
                                  value={item.cgstRate}
                                  onChange={(e) => handleItemChange(index, 'cgstRate', parseFloat(e.target.value) || 0)}
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  className="w-16 border border-gray-300 rounded px-1 py-0.5 text-xs focus:ring-1 focus:ring-blue-500"
                                />
                                <span className="text-xs">%</span>
                              </div>
                            </>
                          )}
                          <div className="flex items-center space-x-1">
                            <span className="text-xs text-gray-500">Service:</span>
                            <input
                              type="number"
                              value={item.serviceTaxRate}
                              onChange={(e) => handleItemChange(index, 'serviceTaxRate', parseFloat(e.target.value) || 0)}
                              min="0"
                              max="100"
                              step="0.1"
                              className="w-16 border border-gray-300 rounded px-1 py-0.5 text-xs focus:ring-1 focus:ring-blue-500"
                            />
                            <span className="text-xs">%</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2">
                        <div className="text-sm">
                          <div className="font-medium">₹{item.totalPrice.toFixed(2)}</div>
                          <div className="text-xs text-gray-500">
                            Base: ₹{(item.quantity * item.unitPrice).toFixed(2)}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="date"
                          value={item.date}
                          onChange={(e) => handleItemChange(index, 'date', e.target.value)}
                          className="w-32 border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                          className="text-red-600 hover:text-red-900 p-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bill Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Bill Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="mb-4">
                  <h4 className="text-md font-medium text-gray-900 mb-2">Discount</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discount Value
                      </label>
                      <input
                        type="number"
                        name="discount"
                        value={formData.discount}
                        onChange={handleChange}
                        min="0"
                        step="0.01"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discount Type
                      </label>
                      <select
                        name="discountType"
                        value={formData.discountType}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="amount">Amount (₹)</option>
                        <option value="percentage">Percentage (%)</option>
                      </select>
                    </div>
                  </div>
                </div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Additional notes or comments..."
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Subtotal:</span>
                  <span className="text-sm text-gray-900">₹{billTotals.subtotal.toFixed(2)}</span>
                </div>
                {!isInterState && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">SGST:</span>
                      <span className="text-sm text-gray-900">₹{billTotals.totalSgst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">CGST:</span>
                      <span className="text-sm text-gray-900">₹{billTotals.totalCgst.toFixed(2)}</span>
                    </div>
                  </>
                )}
                {isInterState && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">IGST:</span>
                    <span className="text-sm text-gray-900">₹{billTotals.totalIgst.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Service Tax:</span>
                  <span className="text-sm text-gray-900">₹{billTotals.totalServiceTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total Tax:</span>
                  <span className="text-sm text-gray-900">₹{billTotals.totalTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Discount:</span>
                  <span className="text-sm text-gray-900">
                    -₹{billTotals.discount.toFixed(2)}
                    {formData.discountType === 'percentage' && ` (${formData.discount}%)`}
                  </span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between">
                    <span className="text-base font-medium text-gray-900">Total Amount:</span>
                    <span className="text-base font-medium text-gray-900">₹{billTotals.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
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
              <span>{bill ? 'Update Bill' : 'Create Bill'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}