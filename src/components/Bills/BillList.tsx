import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Receipt,
  User,
  Calendar,
  Edit,
  Trash2,
  Eye,
  Download,
  Send,
  Phone,
  Mail,
} from 'lucide-react';
import { Bill } from '../../types';
import BillDetails from './BillDetails';

// Mock data with more bills for different days
const mockBills: Bill[] = [
  {
    id: '1',
    patientId: '1',
    billNumber: 'BILL-2024-001',
    status: 'paid',
    items: [
      {
        id: '1',
        type: 'consultation',
        description: 'Cardiology Consultation',
        quantity: 1,
        unitPrice: 800,
        totalPrice: 800,
        date: '2024-01-20',
      },
      {
        id: '2',
        type: 'test',
        description: 'ECG Test',
        quantity: 1,
        unitPrice: 500,
        totalPrice: 500,
        date: '2024-01-20',
      },
    ],
    subtotal: 1300,
    tax: 130,
    //discount: 0,
    totalAmount: 1430,
    paidAmount: 1430,
    balanceAmount: 0,
    totalSgst: 65,
    totalCgst: 65,
    totalIgst: 0,
    totalServiceTax: 0,
    totalTax: 130,
    //discount: 0,
    discountType: 'amount',
    billDate: '2024-01-20',
    dueDate: '2024-02-19',
    paidDate: '2024-01-20',
    paymentMethod: 'card',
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
      address: '123 Main St, City, State 12345',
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
    patientId: '2',
    billNumber: 'BILL-2024-002',
    status: 'pending',
    items: [
      {
        id: '3',
        type: 'medicine',
        description: 'Amoxicillin 500mg',
        quantity: 10,
        unitPrice: 35,
        totalPrice: 350,
        date: '2024-01-20',
      },
    ],
    subtotal: 350,
    tax: 35,
    discount: 50,
    totalAmount: 335,
    paidAmount: 0,
    balanceAmount: 335,
    totalSgst: 17.5,
    totalCgst: 17.5,
    totalIgst: 0,
    totalServiceTax: 0,
    totalTax: 35,
    //discount: 50,
    discountType: 'amount',
    billDate: '2024-01-20',
    dueDate: '2024-02-19',
    createdAt: '2024-01-20T14:30:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
    patient: {
      id: '2',
      firstName: 'Maria',
      lastName: 'Garcia',
      email: 'maria.garcia@email.com',
      phone: '+1 (555) 234-5678',
      dateOfBirth: '1992-07-22',
      gender: 'female',
      address: '456 Oak Ave, City, State 12345',
      emergencyContact: 'Carlos Garcia',
      emergencyPhone: '+1 (555) 876-5432',
      bloodType: 'A-',
      allergies: ['Latex'],
      medicalHistory: 'Asthma',
      createdAt: '2024-01-16T14:30:00Z',
      updatedAt: '2024-01-16T14:30:00Z',
    },
  },
  {
    id: '3',
    patientId: '1',
    billNumber: 'BILL-2024-003',
    status: 'partially-paid',
    items: [
      {
        id: '4',
        type: 'bed',
        description: 'ICU Bed - 2 days',
        quantity: 2,
        unitPrice: 7000,
        totalPrice: 14000,
        date: '2024-01-19',
      },
    ],
    subtotal: 14000,
    tax: 1400,
    discount: 500,
    totalAmount: 14900,
    paidAmount: 10000,
    balanceAmount: 4900,
    totalSgst: 700,
    totalCgst: 700,
    totalIgst: 0,
    totalServiceTax: 0,
    totalTax: 1400,
    // discount: 500,
    discountType: 'amount',
    billDate: '2024-01-19',
    dueDate: '2024-02-18',
    paymentMethod: 'cash',
    createdAt: '2024-01-19T09:00:00Z',
    updatedAt: '2024-01-19T09:00:00Z',
    patient: {
      id: '1',
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@email.com',
      phone: '+1 (555) 123-4567',
      dateOfBirth: '1985-03-15',
      gender: 'male',
      address: '123 Main St, City, State 12345',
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
    id: '4',
    patientId: '3',
    billNumber: 'BILL-2024-004',
    status: 'overdue',
    items: [
      {
        id: '5',
        type: 'procedure',
        description: 'Minor Surgery',
        quantity: 1,
        unitPrice: 25000,
        totalPrice: 25000,
        date: '2024-01-18',
      },
    ],
    subtotal: 25000,
    tax: 2500,
    discount: 1000,
    totalAmount: 26500,
    paidAmount: 0,
    balanceAmount: 26500,
    totalSgst: 1250,
    totalCgst: 1250,
    totalIgst: 0,
    totalServiceTax: 0,
    totalTax: 2500,
    //discount: 1000,
    discountType: 'amount',
    billDate: '2024-01-18',
    dueDate: '2024-01-25',
    createdAt: '2024-01-18T11:00:00Z',
    updatedAt: '2024-01-18T11:00:00Z',
    patient: {
      id: '3',
      firstName: 'David',
      lastName: 'Wilson',
      email: 'david.wilson@email.com',
      phone: '+1 (555) 345-6789',
      dateOfBirth: '1978-11-30',
      gender: 'male',
      address: '789 Pine St, City, State 12345',
      emergencyContact: 'Sarah Wilson',
      emergencyPhone: '+1 (555) 654-3210',
      bloodType: 'B+',
      allergies: [],
      medicalHistory: 'None',
      createdAt: '2024-01-17T09:00:00Z',
      updatedAt: '2024-01-17T09:00:00Z',
    },
  },
  {
    id: '5',
    patientId: '4',
    billNumber: 'BILL-2024-005',
    status: 'paid',
    items: [
      // Day 1 - ICU Admission
      {
        id: '10',
        type: 'bed',
        description: 'ICU Bed - Day 1 (Emergency Admission)',
        quantity: 1,
        unitPrice: 7000,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 630,
        cgstAmount: 630,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 7000,
        date: '2024-01-15',
      },
      {
        id: '11',
        type: 'consultation',
        description: 'Emergency Consultation - Dr. Sarah Johnson (Neurology)',
        quantity: 1,
        unitPrice: 1200,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 108,
        cgstAmount: 108,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 1200,
        date: '2024-01-15',
      },
      {
        id: '12',
        type: 'test',
        description: 'CT Scan - Brain',
        quantity: 1,
        unitPrice: 3500,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 315,
        cgstAmount: 315,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 3500,
        date: '2024-01-15',
      },
      {
        id: '13',
        type: 'test',
        description: 'Complete Blood Count (CBC)',
        quantity: 1,
        unitPrice: 800,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 72,
        cgstAmount: 72,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 800,
        date: '2024-01-15',
      },
      {
        id: '14',
        type: 'medicine',
        description: 'Mannitol 20% - 100ml (Brain Edema)',
        quantity: 2,
        unitPrice: 450,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 81,
        cgstAmount: 81,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 900,
        date: '2024-01-15',
      },
      // Day 2 - ICU Continue
      {
        id: '15',
        type: 'bed',
        description: 'ICU Bed - Day 2 (Intensive Monitoring)',
        quantity: 1,
        unitPrice: 7000,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 630,
        cgstAmount: 630,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 7000,
        date: '2024-01-16',
      },
      {
        id: '16',
        type: 'consultation',
        description: 'ICU Round - Dr. Sarah Johnson (Neurology)',
        quantity: 1,
        unitPrice: 800,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 72,
        cgstAmount: 72,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 800,
        date: '2024-01-16',
      },
      {
        id: '17',
        type: 'test',
        description: 'MRI Brain - Follow-up',
        quantity: 1,
        unitPrice: 5500,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 495,
        cgstAmount: 495,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 5500,
        date: '2024-01-16',
      },
      {
        id: '18',
        type: 'medicine',
        description: 'Phenytoin 100mg - Anti-seizure',
        quantity: 3,
        unitPrice: 85,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 22.95,
        cgstAmount: 22.95,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 255,
        date: '2024-01-16',
      },
      {
        id: '19',
        type: 'medicine',
        description: 'Dexamethasone 4mg - Anti-inflammatory',
        quantity: 2,
        unitPrice: 120,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 21.6,
        cgstAmount: 21.6,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 240,
        date: '2024-01-16',
      },
      // Day 3 - Transfer to Non-ICU
      {
        id: '20',
        type: 'bed',
        description: 'Private Room - Day 3 (Transferred from ICU)',
        quantity: 1,
        unitPrice: 4500,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 405,
        cgstAmount: 405,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 4500,
        date: '2024-01-17',
      },
      {
        id: '21',
        type: 'consultation',
        description: 'Ward Round - Dr. Sarah Johnson (Neurology)',
        quantity: 1,
        unitPrice: 600,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 54,
        cgstAmount: 54,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 600,
        date: '2024-01-17',
      },
      {
        id: '22',
        type: 'test',
        description: 'Liver Function Test (LFT)',
        quantity: 1,
        unitPrice: 650,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 58.5,
        cgstAmount: 58.5,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 650,
        date: '2024-01-17',
      },
      {
        id: '23',
        type: 'medicine',
        description: 'Levetiracetam 500mg - Anti-seizure',
        quantity: 2,
        unitPrice: 180,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 32.4,
        cgstAmount: 32.4,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 360,
        date: '2024-01-17',
      },
      {
        id: '24',
        type: 'medicine',
        description: 'Pantoprazole 40mg - Gastric Protection',
        quantity: 1,
        unitPrice: 95,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 8.55,
        cgstAmount: 8.55,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 95,
        date: '2024-01-17',
      },
      // Day 4 - Non-ICU Continue
      {
        id: '25',
        type: 'bed',
        description: 'Private Room - Day 4 (Recovery Phase)',
        quantity: 1,
        unitPrice: 4500,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 405,
        cgstAmount: 405,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 4500,
        date: '2024-01-18',
      },
      {
        id: '26',
        type: 'consultation',
        description: 'Ward Round - Dr. Sarah Johnson (Neurology)',
        quantity: 1,
        unitPrice: 600,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 54,
        cgstAmount: 54,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 600,
        date: '2024-01-18',
      },
      {
        id: '27',
        type: 'consultation',
        description: 'Physiotherapy Consultation - Dr. Mark Wilson',
        quantity: 1,
        unitPrice: 500,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 45,
        cgstAmount: 45,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 500,
        date: '2024-01-18',
      },
      {
        id: '28',
        type: 'test',
        description: 'EEG - Brain Activity Monitoring',
        quantity: 1,
        unitPrice: 2200,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 198,
        cgstAmount: 198,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 2200,
        date: '2024-01-18',
      },
      {
        id: '29',
        type: 'medicine',
        description: 'Levetiracetam 500mg - Maintenance Dose',
        quantity: 2,
        unitPrice: 180,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 32.4,
        cgstAmount: 32.4,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 360,
        date: '2024-01-18',
      },
      // Day 5 - Discharge Day
      {
        id: '30',
        type: 'bed',
        description: 'Private Room - Day 5 (Discharge Day)',
        quantity: 1,
        unitPrice: 4500,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 405,
        cgstAmount: 405,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 4500,
        date: '2024-01-19',
      },
      {
        id: '31',
        type: 'consultation',
        description: 'Discharge Consultation - Dr. Sarah Johnson',
        quantity: 1,
        unitPrice: 800,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 72,
        cgstAmount: 72,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 800,
        date: '2024-01-19',
      },
      {
        id: '32',
        type: 'test',
        description: 'Final Blood Work - CBC & Basic Metabolic Panel',
        quantity: 1,
        unitPrice: 950,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 85.5,
        cgstAmount: 85.5,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 950,
        date: '2024-01-19',
      },
      {
        id: '33',
        type: 'medicine',
        description: 'Discharge Medications - 30 days supply',
        quantity: 1,
        unitPrice: 2500,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 225,
        cgstAmount: 225,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 2500,
        date: '2024-01-19',
      },
      {
        id: '34',
        type: 'other',
        description: 'Discharge Summary & Medical Records',
        quantity: 1,
        unitPrice: 200,
        sgstRate: 9,
        cgstRate: 9,
        igstRate: 18,
        serviceTaxRate: 0,
        sgstAmount: 18,
        cgstAmount: 18,
        igstAmount: 0,
        serviceTaxAmount: 0,
        totalPrice: 200,
        date: '2024-01-19',
      },
    ],
    subtotal: 58950,
    totalSgst: 2947.5,
    totalCgst: 2947.5,
    totalIgst: 0,
    totalServiceTax: 0,
    totalTax: 5895,
    discount: 2000,
    discountType: 'amount',
    totalAmount: 62845,
    paidAmount: 62845,
    balanceAmount: 0,
    billDate: '2024-01-19',
    dueDate: '2024-02-18',
    paidDate: '2024-01-20',
    paymentMethod: 'insurance',
    notes:
      '5-day IPD stay: 2 days ICU + 3 days Private Room. Neurological condition with full recovery. Insurance claim processed.',
    createdAt: '2024-01-19T16:00:00Z',
    updatedAt: '2024-01-20T10:00:00Z',
    patient: {
      id: '4',
      patientId: 'PAT20240004',
      firstName: 'Robert',
      lastName: 'Anderson',
      email: 'robert.anderson@email.com',
      phone: '+1 (555) 456-7890',
      dateOfBirth: '1975-09-12',
      gender: 'male',
      address: '321 Elm Street, Medical City, State 54321',
      emergencyContact: 'Linda Anderson',
      emergencyPhone: '+1 (555) 789-0123',
      bloodType: 'AB+',
      allergies: ['Sulfa drugs'],
      medicalHistory: 'Hypertension, Previous head injury (2019)',
      documents: [
        { id: '4', type: 'aadhar', number: '9876 5432 1098', isVerified: true },
        { id: '5', type: 'pan', number: 'FGHIJ5678K', isVerified: true },
      ],
      createdAt: '2024-01-15T08:00:00Z',
      updatedAt: '2024-01-19T16:00:00Z',
    },
  },
];

export default function BillList() {
  const [bills] = useState<Bill[]>(mockBills);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFromFilter, setDateFromFilter] = useState('');
  const [dateToFilter, setDateToFilter] = useState('');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  // Group bills by patient
  const groupBillsByPatient = (bills: Bill[]) => {
    const grouped = bills.reduce(
      (acc, bill) => {
        const patientId = bill.patientId;
        if (!acc[patientId]) {
          acc[patientId] = [];
        }
        acc[patientId].push(bill);
        return acc;
      },
      {} as Record<string, Bill[]>
    );

    return Object.entries(grouped).map(([, patientBills]) => ({
      patient: patientBills[0].patient!,
      bills: patientBills.sort(
        (a, b) => new Date(b.billDate).getTime() - new Date(a.billDate).getTime()
      ),
    }));
  };

  const filteredBills = bills.filter((bill) => {
    const matchesSearch =
      bill.billNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.patient?.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.patient?.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.patient?.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || bill.status === statusFilter;

    const matchesDateFrom = !dateFromFilter || bill.billDate >= dateFromFilter;
    const matchesDateTo = !dateToFilter || bill.billDate <= dateToFilter;

    return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo;
  });

  const groupedBills = groupBillsByPatient(filteredBills);

  const getPatientStats = (patientBills: Bill[]) => {
    const totalAmount = patientBills.reduce((sum, bill) => sum + bill.totalAmount, 0);
    const paidAmount = patientBills.reduce((sum, bill) => sum + bill.paidAmount, 0);
    const pendingCount = patientBills.filter((bill) => bill.balanceAmount > 0).length;

    return {
      totalAmount,
      paidAmount,
      pendingCount,
      totalBills: patientBills.length,
      latestBillDate: patientBills[0]?.billDate,
    };
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bill Management</h1>
          <p className="text-gray-600">Manage patient bills and payments</p>
        </div>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
          <Plus className="w-5 h-5" />
          <span>New Bill</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by bill number, patient name, or email..."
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
                <option value="draft">Draft</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="partially-paid">Partially Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={dateFromFilter}
                onChange={(e) => setDateFromFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="From Date"
              />
              <span className="text-gray-500">to</span>
              <input
                type="date"
                value={dateToFilter}
                onChange={(e) => setDateToFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="To Date"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Patient-wise Bills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {groupedBills.map(({ patient, bills: patientBills }) => {
          const stats = getPatientStats(patientBills);

          return (
            <div
              key={patient.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              {/* Patient Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {patient.firstName} {patient.lastName}
                    </h3>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <Phone className="w-3 h-3 mr-1" />
                      {patient.phone}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Latest Bill</div>
                  <div className="text-sm font-medium text-gray-900">
                    {new Date(stats.latestBillDate).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Patient Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-blue-600">{stats.totalBills}</div>
                  <div className="text-xs text-blue-600">Total Bills</div>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-green-600">
                    ₹{stats.totalAmount.toFixed(0)}
                  </div>
                  <div className="text-xs text-green-600">Total Amount</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-purple-600">
                    ₹{stats.paidAmount.toFixed(0)}
                  </div>
                  <div className="text-xs text-purple-600">Paid Amount</div>
                </div>
                <div className="bg-red-50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-red-600">{stats.pendingCount}</div>
                  <div className="text-xs text-red-600">Pending Bills</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center text-sm text-gray-500">
                  <Mail className="w-4 h-4 mr-1" />
                  {patient.email}
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedBill(patientBills[0])}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors flex items-center space-x-1"
                  >
                    <Eye className="w-3 h-3" />
                    <span>View Details</span>
                  </button>
                  <button
                    className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    className="text-purple-600 hover:text-purple-900 p-1 rounded transition-colors"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    className="text-indigo-600 hover:text-indigo-900 p-1 rounded transition-colors"
                    title="Send"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  <button
                    className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {groupedBills.length === 0 && (
        <div className="text-center py-12">
          <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <div className="text-gray-500">No patients with bills found matching your criteria.</div>
        </div>
      )}

      {/* Bill Details Modal */}
      {selectedBill && <BillDetails bill={selectedBill} onClose={() => setSelectedBill(null)} />}
    </div>
  );
}
