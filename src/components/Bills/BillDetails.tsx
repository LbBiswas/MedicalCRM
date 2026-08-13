import React from 'react';
import {
  X,
  Download,
  Send,
  CreditCard,
  Calendar,
  User,
  Phone,
  MapPin,
  Receipt,
} from 'lucide-react';
import { Bill } from '../../types';

interface BillDetailsProps {
  bill: Bill;
  onClose: () => void;
}

export default function BillDetails({ bill, onClose }: BillDetailsProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'partially-paid':
        return 'bg-blue-100 text-blue-800';
      case 'overdue':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentMethodIcon = (method?: string) => {
    switch (method) {
      case 'card':
        return <CreditCard className="w-4 h-4" />;
      case 'cash':
        return <Receipt className="w-4 h-4" />;
      case 'insurance':
        return <Receipt className="w-4 h-4" />;
      case 'bank-transfer':
        return <CreditCard className="w-4 h-4" />;
      default:
        return <CreditCard className="w-4 h-4" />;
    }
  };

  const getServiceTypeLabel = (type: string) => {
    switch (type) {
      case 'consultation':
        return 'OPD Consultation';
      case 'emergency':
        return 'Emergency';
      case 'surgery':
        return 'Surgery';
      case 'diagnostic':
        return 'Diagnostic Test';
      case 'medicine':
        return 'Medicine';
      case 'bed':
        return 'Bed Charges';
      case 'test':
        return 'Medical Test';
      case 'procedure':
        return 'Medical Procedure';
      case 'other':
        return 'Other Services';
      default:
        return type.charAt(0).toUpperCase() + type.slice(1);
    }
  };

  const formatDateLabel = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
  };

  // Group items by date
  const itemsByDate = bill.items.reduce(
    (acc, item) => {
      const date = item.date;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(item);
      return acc;
    },
    {} as Record<string, typeof bill.items>
  );

  // Sort dates in descending order
  const sortedDates = Object.keys(itemsByDate).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Receipt className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{bill.billNumber}</h2>
              <p className="text-sm text-gray-600">Medical Bill Invoice</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(bill.status)}`}
            >
              {bill.status.replace('-', ' ').toUpperCase()}
            </span>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Hospital & Patient Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Hospital Info */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Gourab's Hospital</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p className="flex items-center">
                  <MapPin className="w-4 h-4 mr-2" />
                  123 Healthcare Avenue, Medical District, Kolkata
                </p>
                <p className="flex items-center">
                  <Phone className="w-4 h-4 mr-2" />
                  +91 98765 43210
                </p>
                <p>Email: info@gourabshospital.com</p>
                <p>GSTIN: 19AABCU9603R1ZM</p>
              </div>
            </div>

            {/* Patient Info */}
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="w-5 h-5 mr-2" />
                Patient Information
              </h3>
              <div className="space-y-2 text-sm">
                <p className="font-medium text-gray-900">
                  {bill.patient?.firstName} {bill.patient?.lastName}
                </p>
                <p className="text-gray-600">Patient ID: {bill.patient?.patientId}</p>
                <p className="text-gray-600">{bill.patient?.email}</p>
                <p className="flex items-center text-gray-600">
                  <Phone className="w-4 h-4 mr-2" />
                  {bill.patient?.phone}
                </p>
                <p className="flex items-center text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  {bill.patient?.address}
                </p>
                <p className="text-gray-600">
                  Blood Type:{' '}
                  <span className="font-medium text-red-600">{bill.patient?.bloodType}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Bill Dates */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Bill Date</p>
                  <p className="font-medium text-gray-900">
                    {new Date(bill.billDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="text-sm text-gray-600">Due Date</p>
                  <p className="font-medium text-gray-900">
                    {new Date(bill.dueDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>
            {bill.paidDate && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-600">Paid Date</p>
                    <p className="font-medium text-gray-900">
                      {new Date(bill.paidDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bill Items */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Services & Items</h3>
            <div className="space-y-4">
              {sortedDates.map((date) => (
                <div key={date} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                    <h4 className="font-medium text-gray-900">{formatDateLabel(date)}</h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Service
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Description
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Qty
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Rate
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tax
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {itemsByDate[date].map((item, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {getServiceTypeLabel(item.type)}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">{item.description}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 text-right">
                              {item.quantity}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900 text-right">
                              ₹{item.unitPrice.toFixed(2)}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 text-right">
                              <div className="text-xs">
                                {item.sgstAmount > 0 && (
                                  <div>SGST: ₹{item.sgstAmount.toFixed(2)}</div>
                                )}
                                {item.cgstAmount > 0 && (
                                  <div>CGST: ₹{item.cgstAmount.toFixed(2)}</div>
                                )}
                                {item.igstAmount > 0 && (
                                  <div>IGST: ₹{item.igstAmount.toFixed(2)}</div>
                                )}
                                {item.serviceTaxAmount > 0 && (
                                  <div>Service: ₹{item.serviceTaxAmount.toFixed(2)}</div>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-gray-900 text-right">
                              ₹{item.totalPrice.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">₹{bill.subtotal.toFixed(2)}</span>
                </div>
                {bill.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>
                      Discount ({bill.discountType === 'percentage' ? `${bill.discount}%` : '₹'}):
                    </span>
                    <span>
                      -₹
                      {(bill.discountType === 'percentage'
                        ? (bill.subtotal * bill.discount) / 100
                        : bill.discount
                      ).toFixed(2)}
                    </span>
                  </div>
                )}
                {bill.totalSgst > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">SGST:</span>
                    <span className="font-medium">₹{bill.totalSgst.toFixed(2)}</span>
                  </div>
                )}
                {bill.totalCgst > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">CGST:</span>
                    <span className="font-medium">₹{bill.totalCgst.toFixed(2)}</span>
                  </div>
                )}
                {bill.totalIgst > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">IGST:</span>
                    <span className="font-medium">₹{bill.totalIgst.toFixed(2)}</span>
                  </div>
                )}
                {bill.totalServiceTax > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Service Tax:</span>
                    <span className="font-medium">₹{bill.totalServiceTax.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Tax:</span>
                  <span className="font-medium">₹{bill.totalTax.toFixed(2)}</span>
                </div>
              </div>
              <div className="border-l border-gray-200 pl-6">
                <div className="flex justify-between text-xl font-bold text-gray-900 mb-4">
                  <span>Total Amount:</span>
                  <span>₹{bill.totalAmount.toFixed(2)}</span>
                </div>
                {bill.paidAmount > 0 && (
                  <div className="flex justify-between text-green-600 mb-2">
                    <span>Amount Paid:</span>
                    <span>₹{bill.paidAmount.toFixed(2)}</span>
                  </div>
                )}
                {bill.balanceAmount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Balance Due:</span>
                    <span>₹{bill.balanceAmount.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Payment Information */}
          {bill.paymentMethod && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                {getPaymentMethodIcon(bill.paymentMethod)}
                <span className="ml-2">Payment Information</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Payment Method</p>
                  <p className="font-medium text-gray-900 capitalize">
                    {bill.paymentMethod.replace('-', ' ')}
                  </p>
                </div>
                {bill.paidDate && (
                  <div>
                    <p className="text-sm text-gray-600">Payment Date</p>
                    <p className="font-medium text-gray-900">
                      {new Date(bill.paidDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
              {bill.notes && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600">Notes</p>
                  <p className="text-sm text-gray-900 mt-1">{bill.notes}</p>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
            <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
            <button className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
              <Send className="w-4 h-4" />
              <span>Send Email</span>
            </button>
            {bill.status !== 'paid' && (
              <button className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                <CreditCard className="w-4 h-4" />
                <span>Record Payment</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
