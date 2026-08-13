import React, { useState } from 'react';
import {
  X,
  Save,
  Plus,
  Trash2,
  Receipt,
  Search,
  User,
  FileText,
  Calculator,
  AlertCircle,
} from 'lucide-react';
import { Bill, BillItem, Patient, Doctor, Medicine, MedicalTest } from '../../types';
import { calculateTax, calculateBillTotals } from '../../utils/taxCalculations';

// Mock data for dynamic item selection
const mockDoctors: Doctor[] = [
  {
    id: '1',
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'emily.davis@gourabshospital.com',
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
    email: 'michael.brown@gourabshospital.com',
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
  {
    id: '3',
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@gourabshospital.com',
    phone: '+91 98765 43214',
    specialization: 'Neurology',
    licenseNumber: 'MD34567',
    department: 'Neurology',
    experience: 15,
    consultationCharge: 1000,
    availability: [],
    createdAt: '2024-01-17T09:00:00Z',
    updatedAt: '2024-01-17T09:00:00Z',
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
    description: 'Pain reliever and fever reducer',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'Amoxicillin',
    genericName: 'Amoxicillin',
    manufacturer: 'MediLab',
    category: 'Antibiotic',
    dosage: '250mg',
    unit: 'Capsule',
    price: 35.0,
    stock: 25,
    minStock: 30,
    expiryDate: '2025-06-30',
    batchNumber: 'ML2024002',
    sgstRate: 9,
    cgstRate: 9,
    igstRate: 18,
    serviceTaxRate: 0,
    description: 'Broad-spectrum antibiotic',
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-16T14:30:00Z',
  },
];

const mockMedicalTests: MedicalTest[] = [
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
  {
    id: '2',
    name: 'Chest X-Ray',
    category: 'imaging',
    description: 'Radiographic examination of chest',
    price: 1500.0,
    duration: 15,
    preparation: 'Remove jewelry and metal objects',
    department: 'Radiology',
    phone: '+91 98765 43210',
    documents: [{ id: '2', type: 'pan', number: 'ABCDE1234F', isVerified: true }],
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-16T14:30:00Z',
  },
];

// Mock patient data for search
const mockPatients: Patient[] = [
  {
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
    documents: [
      { id: '1', type: 'aadhar', number: '1234 5678 9012', isVerified: true },
      { id: '2', type: 'pan', number: 'ABCDE1234F', isVerified: true },
    ],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    patientId: 'PAT20240002',
    firstName: 'Maria',
    lastName: 'Garcia',
    email: 'maria.garcia@email.com',
    phone: '+91 98765 43212',
    dateOfBirth: '1992-07-22',
    gender: 'female',
    address: '456 Oak Ave, City, State 12345',
    emergencyContact: 'Carlos Garcia',
    emergencyPhone: '+91 98765 43213',
    bloodType: 'A-',
    allergies: ['Latex'],
    medicalHistory: 'Asthma',
    documents: [
      { id: '3', type: 'voter', number: 'ABC1234567', isVerified: true },
      { id: '4', type: 'driving_license', number: 'DL1420110012345', isVerified: true },
    ],
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-16T14:30:00Z',
  },
  {
    id: '3',
    patientId: 'PAT20240003',
    firstName: 'Rajesh',
    lastName: 'Kumar',
    email: 'rajesh.kumar@email.com',
    phone: '+91 98765 43213',
    dateOfBirth: '1978-11-30',
    gender: 'male',
    address: '789 Pine St, City, State 12345',
    emergencyContact: 'Priya Kumar',
    emergencyPhone: '+91 98765 43214',
    bloodType: 'B+',
    allergies: [],
    medicalHistory: 'Diabetes Type 2',
    documents: [
      { id: '5', type: 'aadhar', number: '9876 5432 1098', isVerified: true },
      { id: '6', type: 'ration', number: 'RAT1234567890', isVerified: true },
    ],
    createdAt: '2024-01-17T09:00:00Z',
    updatedAt: '2024-01-17T09:00:00Z',
  },
];

interface BillEntryFormProps {
  onSave: (bill: Partial<Bill>) => void;
  onCancel: () => void;
}

export default function BillEntryForm({ onSave, onCancel }: BillEntryFormProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isInterState, setIsInterState] = useState(false);

  const [formData, setFormData] = useState({
    billNumber: `BILL-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
    status: 'draft' as const,
    billDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    discount: 0,
    discountType: 'amount' as const,
    notes: '',
  });

  const [items, setItems] = useState<BillItem[]>([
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
    },
  ]);

  const handleSearch = (term: string) => {
    setSearchTerm(term);

    if (term.length >= 2) {
      const results = mockPatients.filter((patient) => {
        const searchLower = term.toLowerCase().replace(/\s/g, '');

        // Search by name
        const nameMatch =
          patient.firstName.toLowerCase().includes(searchLower) ||
          patient.lastName.toLowerCase().includes(searchLower) ||
          `${patient.firstName} ${patient.lastName}`.toLowerCase().includes(term.toLowerCase());

        // Search by phone (remove spaces and special characters)
        const phoneMatch = patient.phone
          .replace(/[\s-()]/g, '')
          .includes(term.replace(/[\s-()]/g, ''));

        // Search by patient ID
        const patientIdMatch = patient.patientId.toLowerCase().includes(searchLower);

        // Search by document number (remove spaces)
        const documentMatch = patient.documents?.some((doc) =>
          doc.number.replace(/\s/g, '').toLowerCase().includes(searchLower)
        );

        // Search by email
        const emailMatch = patient.email.toLowerCase().includes(searchLower);

        return nameMatch || phoneMatch || patientIdMatch || documentMatch || emailMatch;
      });

      setSearchResults(results);
      setShowResults(true);
    } else {
      setShowResults(false);
      setSearchResults([]);
    }
  };

  const selectPatient = (patient: Patient) => {
    setSelectedPatient(patient);
    setSearchTerm(`${patient.firstName} ${patient.lastName} (${patient.patientId})`);
    setShowResults(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPatient) {
      alert('Please select a patient');
      return;
    }

    if (items.length === 0 || items.every((item) => !item.description.trim())) {
      alert('Please add at least one bill item');
      return;
    }

    const billTotals = calculateBillTotals(
      items,
      formData.discount,
      formData.discountType,
      isInterState
    );

    const billData = {
      ...formData,
      patientId: selectedPatient.patientId,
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
      patient: selectedPatient,
    };

    onSave(billData);
  };

  const handleChange = (
    e: React.TargetEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'discount' ? Number(value) : value,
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

  const handleItemTypeChange = (index: number, type: string) => {
    const updatedItems = [...items];
    updatedItems[index] = {
      ...updatedItems[index],
      type: type as BillItem['type'],
      description: '',
      unitPrice: 0,
      selectedItemId: undefined,
    };
    setItems(updatedItems);
  };

  const handleItemSelection = (index: number, itemId: string, itemType: string) => {
    const updatedItems = [...items];
    let selectedItem;
    let description = '';
    let unitPrice = 0;

    switch (itemType) {
      case 'consultation':
        selectedItem = mockDoctors.find((d) => d.id === itemId);
        if (selectedItem) {
          description = `${selectedItem.specialization} Consultation - Dr. ${selectedItem.firstName} ${selectedItem.lastName}`;
          unitPrice = selectedItem.consultationCharge || 0;
        }
        break;
      case 'medicine':
        selectedItem = mockMedicines.find((m) => m.id === itemId);
        if (selectedItem) {
          description = `${selectedItem.name} ${selectedItem.dosage} - ${selectedItem.genericName}`;
          unitPrice = selectedItem.price;
        }
        break;
      case 'test':
        selectedItem = mockMedicalTests.find((t) => t.id === itemId);
        if (selectedItem) {
          description = `${selectedItem.name} - ${selectedItem.department}`;
          unitPrice = selectedItem.price;
        }
        break;
    }

    updatedItems[index] = {
      ...updatedItems[index],
      selectedItemId: itemId,
      description,
      unitPrice,
    };

    // Recalculate taxes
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

  const getDocumentTypeLabel = (type: string) => {
    const labels = {
      aadhar: 'Aadhar Card',
      pan: 'PAN Card',
      voter: 'Voter ID',
      ration: 'Ration Card',
      driving_license: 'Driving License',
      passport: 'Passport',
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getItemOptions = (type: string) => {
    switch (type) {
      case 'consultation':
        return mockDoctors.map((doctor) => ({
          id: doctor.id,
          label: `Dr. ${doctor.firstName} ${doctor.lastName} - ${doctor.specialization}`,
          price: doctor.consultationCharge || 0,
          details: `${doctor.experience} years experience`,
        }));
      case 'medicine':
        return mockMedicines.map((medicine) => ({
          id: medicine.id,
          label: `${medicine.name} ${medicine.dosage}`,
          price: medicine.price,
          details: `${medicine.genericName} - Stock: ${medicine.stock}`,
        }));
      case 'test':
        return mockMedicalTests.map((test) => ({
          id: test.id,
          label: test.name,
          price: test.price,
          details: `${test.department} - ${test.duration} min`,
        }));
      default:
        return [];
    }
  };

  const billTotals = calculateBillTotals(
    items,
    formData.discount,
    formData.discountType,
    isInterState
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-7xl w-full max-h-[95vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Receipt className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Create New Bill</h2>
              <p className="text-sm text-gray-500">
                Search patient and create bill with GST calculations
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
          {/* Patient Search Section */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Search className="w-5 h-5 mr-2" />
              Search Patient
            </h3>
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by Patient ID, Name, Phone, Email, or Document Number..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 pr-4 py-3 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
              />

              {/* Search Results Dropdown */}
              {showResults && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
                  {searchResults.map((patient) => (
                    <div
                      key={patient.id}
                      onClick={() => selectPatient(patient)}
                      className="p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900">
                            {patient.firstName} {patient.lastName}
                          </div>
                          <div className="text-sm text-gray-600">
                            ID: <span className="font-mono text-blue-600">{patient.patientId}</span>{' '}
                            • Phone: {patient.phone}
                          </div>
                          <div className="text-sm text-gray-600">Email: {patient.email}</div>
                          <div className="text-xs text-gray-500">
                            Documents:{' '}
                            {patient.documents
                              ?.map((doc) => getDocumentTypeLabel(doc.type))
                              .join(', ')}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-red-600">
                            {patient.bloodType}
                          </div>
                          <div className="text-xs text-gray-500 capitalize">{patient.gender}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {showResults && searchResults.length === 0 && searchTerm.length >= 2 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 p-4 text-center text-gray-500">
                  <AlertCircle className="w-5 h-5 mx-auto mb-2" />
                  No patients found matching your search criteria
                </div>
              )}
            </div>

            {/* Search Criteria Help */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white rounded-lg p-3">
                <div className="font-medium text-gray-900 mb-1">Search by Patient ID</div>
                <div className="text-gray-600">e.g., PAT20240001</div>
              </div>
              <div className="bg-white rounded-lg p-3">
                <div className="font-medium text-gray-900 mb-1">Search by Phone</div>
                <div className="text-gray-600">e.g., 98765 43210</div>
              </div>
              <div className="bg-white rounded-lg p-3">
                <div className="font-medium text-gray-900 mb-1">Search by Document</div>
                <div className="text-gray-600">e.g., Aadhar, PAN, Voter ID</div>
              </div>
            </div>
          </div>

          {/* Selected Patient Details */}
          {selectedPatient && (
            <div className="bg-green-50 rounded-lg p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                <User className="w-5 h-5 mr-2" />
                Selected Patient
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Basic Info */}
                <div className="space-y-3">
                  <h4 className="text-md font-medium text-gray-900">Personal Information</h4>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">Name:</span> {selectedPatient.firstName}{' '}
                      {selectedPatient.lastName}
                    </p>
                    <p>
                      <span className="font-medium">Patient ID:</span>{' '}
                      <span className="text-blue-600 font-mono">{selectedPatient.patientId}</span>
                    </p>
                    <p>
                      <span className="font-medium">Phone:</span> {selectedPatient.phone}
                    </p>
                    <p>
                      <span className="font-medium">Email:</span> {selectedPatient.email}
                    </p>
                    <p>
                      <span className="font-medium">Blood Type:</span>{' '}
                      <span className="font-medium text-red-600">{selectedPatient.bloodType}</span>
                    </p>
                  </div>
                </div>

                {/* Documents */}
                <div className="space-y-3">
                  <h4 className="text-md font-medium text-gray-900 flex items-center">
                    <FileText className="w-4 h-4 mr-2" />
                    Identity Documents
                  </h4>
                  <div className="space-y-2">
                    {selectedPatient.documents?.map((doc) => (
                      <div key={doc.id} className="text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{getDocumentTypeLabel(doc.type)}:</span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              doc.isVerified
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {doc.isVerified ? 'Verified' : 'Invalid'}
                          </span>
                        </div>
                        <p className="text-gray-600 font-mono">{doc.number}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Medical Info */}
                <div className="space-y-3">
                  <h4 className="text-md font-medium text-gray-900">Medical Information</h4>
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="font-medium">Allergies:</span>{' '}
                      {selectedPatient.allergies?.join(', ') || 'None'}
                    </p>
                    <p>
                      <span className="font-medium">Medical History:</span>{' '}
                      {selectedPatient.medicalHistory || 'None'}
                    </p>
                    <p>
                      <span className="font-medium">Emergency Contact:</span>{' '}
                      {selectedPatient.emergencyContact}
                    </p>
                    <p>
                      <span className="font-medium">Emergency Phone:</span>{' '}
                      {selectedPatient.emergencyPhone}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bill Information */}
          {selectedPatient && (
            <>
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="draft">Draft</option>
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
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

                <div className="space-y-4">
                  {items.map((item, index) => (
                    <div key={item.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                        {/* Item Type */}
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Type
                          </label>
                          <select
                            value={item.type}
                            onChange={(e) => handleItemTypeChange(index, e.target.value)}
                            className="w-full border border-gray-300 rounded px-2 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          >
                            <option value="consultation">Consultation</option>
                            <option value="medicine">Medicine</option>
                            <option value="test">Test</option>
                            <option value="bed">Bed</option>
                            <option value="procedure">Procedure</option>
                            <option value="other">Other</option>
                          </select>
                        </div>

                        {/* Dynamic Item Selection */}
                        {['consultation', 'medicine', 'test'].includes(item.type) && (
                          <div className="md:col-span-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Select{' '}
                              {item.type === 'consultation'
                                ? 'Doctor'
                                : item.type === 'medicine'
                                  ? 'Medicine'
                                  : 'Test'}
                            </label>
                            <select
                              value={item.selectedItemId || ''}
                              onChange={(e) =>
                                handleItemSelection(index, e.target.value, item.type)
                              }
                              className="w-full border border-gray-300 rounded px-2 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                              <option value="">Select {item.type}</option>
                              {getItemOptions(item.type).map((option) => (
                                <option key={option.id} value={option.id}>
                                  {option.label} - ₹{option.price} ({option.details})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {/* Manual Description for other types */}
                        {!['consultation', 'medicine', 'test'].includes(item.type) && (
                          <div className="md:col-span-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Description
                            </label>
                            <input
                              type="text"
                              value={item.description}
                              onChange={(e) =>
                                handleItemChange(index, 'description', e.target.value)
                              }
                              className="w-full border border-gray-300 rounded px-2 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="Item description"
                            />
                          </div>
                        )}

                        {/* Quantity */}
                        <div className="md:col-span-1">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Qty
                          </label>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) =>
                              handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)
                            }
                            min="1"
                            className="w-full border border-gray-300 rounded px-2 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>

                        {/* Unit Price */}
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Unit Price
                          </label>
                          <input
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) =>
                              handleItemChange(index, 'unitPrice', parseFloat(e.target.value) || 0)
                            }
                            min="0"
                            step="0.01"
                            className="w-full border border-gray-300 rounded px-2 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>

                        {/* Total */}
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Total
                          </label>
                          <div className="text-sm bg-white border border-gray-300 rounded px-2 py-2">
                            <div className="font-medium">₹{item.totalPrice.toFixed(2)}</div>
                            <div className="text-xs text-gray-500">
                              Base: ₹{(item.quantity * item.unitPrice).toFixed(2)}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="md:col-span-1">
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            disabled={items.length === 1}
                            className="text-red-600 hover:text-red-900 p-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Tax Rates Row */}
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                        {isInterState ? (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              IGST Rate (%)
                            </label>
                            <input
                              type="number"
                              value={item.igstRate}
                              onChange={(e) =>
                                handleItemChange(index, 'igstRate', parseFloat(e.target.value) || 0)
                              }
                              min="0"
                              max="100"
                              step="0.1"
                              className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500"
                            />
                          </div>
                        ) : (
                          <>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                SGST Rate (%)
                              </label>
                              <input
                                type="number"
                                value={item.sgstRate}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    'sgstRate',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                min="0"
                                max="100"
                                step="0.1"
                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                CGST Rate (%)
                              </label>
                              <input
                                type="number"
                                value={item.cgstRate}
                                onChange={(e) =>
                                  handleItemChange(
                                    index,
                                    'cgstRate',
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                min="0"
                                max="100"
                                step="0.1"
                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                          </>
                        )}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Service Tax (%)
                          </label>
                          <input
                            type="number"
                            value={item.serviceTaxRate}
                            onChange={(e) =>
                              handleItemChange(
                                index,
                                'serviceTaxRate',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            min="0"
                            max="100"
                            step="0.1"
                            className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Date
                          </label>
                          <input
                            type="date"
                            value={item.date}
                            onChange={(e) => handleItemChange(index, 'date', e.target.value)}
                            className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bill Summary */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                  <Calculator className="w-5 h-5 mr-2" />
                  Bill Summary
                </h3>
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
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows={4}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Additional notes or comments..."
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Subtotal:</span>
                      <span className="text-sm text-gray-900">
                        ₹{billTotals.subtotal.toFixed(2)}
                      </span>
                    </div>
                    {!isInterState && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">SGST:</span>
                          <span className="text-sm text-gray-900">
                            ₹{billTotals.totalSgst.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">CGST:</span>
                          <span className="text-sm text-gray-900">
                            ₹{billTotals.totalCgst.toFixed(2)}
                          </span>
                        </div>
                      </>
                    )}
                    {isInterState && (
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">IGST:</span>
                        <span className="text-sm text-gray-900">
                          ₹{billTotals.totalIgst.toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Service Tax:</span>
                      <span className="text-sm text-gray-900">
                        ₹{billTotals.totalServiceTax.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Total Tax:</span>
                      <span className="text-sm text-gray-900">
                        ₹{billTotals.totalTax.toFixed(2)}
                      </span>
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
                        <span className="text-base font-medium text-gray-900">
                          ₹{billTotals.totalAmount.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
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
              disabled={!selectedPatient}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>Create Bill</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
