import React, { useState } from 'react';
import { Plus, Receipt, Calculator, FileText, TrendingUp } from 'lucide-react';
import BillEntryForm from './BillEntryForm';
import { Bill } from '../../types';

export default function BillEntryPage() {
  const [showBillForm, setShowBillForm] = useState(false);
  const [recentBills, setRecentBills] = useState<Bill[]>([]);

  const handleBillSave = (billData: Partial<Bill>) => {
    // Here you would save to your backend

    // Add to recent bills for demo
    const newBill = {
      ...billData,
      id: String(Date.now()),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Bill;

    setRecentBills((prev) => [newBill, ...prev.slice(0, 4)]);
    setShowBillForm(false);

    // Show success message
    alert(`Bill ${billData.billNumber} created successfully!`);
  };

  const stats = [
    { label: 'Bills Today', value: '12', change: '+8%', color: 'text-blue-600' },
    { label: 'Revenue Today', value: '₹45,230', change: '+15%', color: 'text-green-600' },
    { label: 'Pending Bills', value: '8', change: '-12%', color: 'text-yellow-600' },
    { label: 'Avg Bill Value', value: '₹3,769', change: '+5%', color: 'text-purple-600' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bill Entry</h1>
          <p className="text-gray-600">
            Create new bills for patients with comprehensive GST calculations
          </p>
        </div>
        <button
          onClick={() => setShowBillForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Create New Bill</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-sm text-green-600">{stat.change}</span>
                  <span className="text-sm text-gray-500 ml-1">vs yesterday</span>
                </div>
              </div>
              <Receipt className={`w-8 h-8 ${stat.color}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setShowBillForm(true)}
            className="p-6 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-left border border-blue-200"
          >
            <Receipt className="w-8 h-8 text-blue-600 mb-3" />
            <h3 className="font-medium text-gray-900">Create New Bill</h3>
            <p className="text-sm text-gray-600 mt-1">Start a new bill with patient search</p>
          </button>
          <button className="p-6 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-left border border-green-200">
            <FileText className="w-8 h-8 text-green-600 mb-3" />
            <h3 className="font-medium text-gray-900">View All Bills</h3>
            <p className="text-sm text-gray-600 mt-1">Browse and manage existing bills</p>
          </button>
          <button className="p-6 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-left border border-purple-200">
            <Calculator className="w-8 h-8 text-purple-600 mb-3" />
            <h3 className="font-medium text-gray-900">GST Reports</h3>
            <p className="text-sm text-gray-600 mt-1">Generate tax and GST reports</p>
          </button>
        </div>
      </div>

      {/* Recent Bills */}
      {recentBills.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recently Created Bills</h2>
          <div className="space-y-3">
            {recentBills.map((bill) => (
              <div
                key={bill.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <div className="font-medium text-gray-900">{bill.billNumber}</div>
                  <div className="text-sm text-gray-600">
                    {bill.patient?.firstName} {bill.patient?.lastName} • ₹
                    {bill.totalAmount?.toFixed(2)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-green-600">Created</div>
                  <div className="text-xs text-gray-500">
                    {new Date(bill.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GST Information Panel */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Calculator className="w-5 h-5 mr-2" />
          GST & Tax Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-md font-medium text-gray-900 mb-3">Intra-State Transactions</h3>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">SGST:</span> State Goods and Services Tax
              </p>
              <p>
                <span className="font-medium">CGST:</span> Central Goods and Services Tax
              </p>
              <p>
                <span className="font-medium">Service Tax:</span> Additional service charges
              </p>
              <p className="text-green-600 font-medium">Total GST = SGST + CGST + Service Tax</p>
            </div>
          </div>
          <div>
            <h3 className="text-md font-medium text-gray-900 mb-3">Inter-State Transactions</h3>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">IGST:</span> Integrated Goods and Services Tax
              </p>
              <p>
                <span className="font-medium">Service Tax:</span> Additional service charges
              </p>
              <p className="text-blue-600 font-medium">Total GST = IGST + Service Tax</p>
              <p className="text-xs text-gray-500 mt-2">
                Note: When IGST is applied, SGST and CGST are not applicable
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-white rounded-lg border border-blue-200">
          <h4 className="font-medium text-gray-900 mb-2">Important Notes:</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Each patient must have valid documents and phone number</li>
            <li>• Medicine batches maintain their original tax rates even after rate changes</li>
            <li>• Search patients by Patient ID, Name, Phone, Email, or Document Number</li>
            <li>• Discounts can be applied as percentage or fixed amount</li>
            <li>• All bills include comprehensive GST breakdown</li>
          </ul>
        </div>
      </div>

      {/* Bill Entry Form Modal */}
      {showBillForm && (
        <BillEntryForm onSave={handleBillSave} onCancel={() => setShowBillForm(false)} />
      )}
    </div>
  );
}
