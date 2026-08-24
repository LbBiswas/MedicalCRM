import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Heart,
  Calendar,
  FileText,
  AlertCircle,
  TestTube,
  Pill,
  Bed,
  ReceiptText,
  ExternalLink,
} from 'lucide-react';
import {
  getPatientPrescriptionHistory,
  searchAppointments,
  searchMedicalRecords,
} from '../../services/api';
import { labOrdersApi, patientLabHistoryApi } from '../../features/laboratory/api';
import { LABORATORY_ROUTES } from '../../features/laboratory/constants';
import { radiologyApi } from '../../features/radiology/api/radiologyApi';
import { RADIOLOGY_ROUTES } from '../../features/radiology/constants';
import { getPatientFinancialAccountByPatient, searchInvoices } from '../../features/billing/api';
import type {
  AppointmentDto,
  MedicalRecordListItemDto,
  PatientDocumentDto,
  PatientDto,
  PrescriptionListItemDto,
} from '../../types/api';
import type {
  InvoiceResponseDto,
  PatientFinancialAccountDto,
} from '../../features/billing/types';
import type {
  LabOrderResponseDto,
  PatientLabHistoryResponseDto,
} from '../../features/laboratory/types';
import type { PatientRadiologyHistoryResponseDto } from '../../features/radiology/types';
import { getCurrentHospitalId } from '../../utils/hospitalManager';

type PatientDetailsTab =
  | 'overview'
  | 'medical'
  | 'appointments'
  | 'labTests'
  | 'radiology'
  | 'medications'
  | 'admissions'
  | 'bills';

interface PatientDetailsProps {
  patient?: PatientDto;
  documents?: PatientDocumentDto[];
  isLoading?: boolean;
  isError?: boolean;
  message?: string;
  success?: boolean;
  onClose: () => void;
}

interface PatientHistoryState {
  medicalRecords: MedicalRecordListItemDto[];
  appointments: AppointmentDto[];
  labOrders: readonly LabOrderResponseDto[];
  labTests: readonly PatientLabHistoryResponseDto[];
  radiologyReports: readonly PatientRadiologyHistoryResponseDto[];
  medications: PrescriptionListItemDto[];
  financialAccount: PatientFinancialAccountDto | null;
  invoices: readonly InvoiceResponseDto[];
}

interface PatientHistoryErrors {
  medicalRecords: string | null;
  appointments: string | null;
  labTests: string | null;
  radiologyReports: string | null;
  medications: string | null;
  bills: string | null;
}

const emptyHistory: PatientHistoryState = {
  medicalRecords: [],
  appointments: [],
  labOrders: [],
  labTests: [],
  radiologyReports: [],
  medications: [],
  financialAccount: null,
  invoices: [],
};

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
    case 'completed':
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'scheduled':
    case 'checked_in':
    case 'pending':
      return 'bg-blue-100 text-blue-800';
    case 'cancelled':
    case 'no_show':
      return 'bg-red-100 text-red-800';
    case 'locked':
      return 'bg-gray-100 text-gray-800';
    case 'amended':
      return 'bg-amber-100 text-amber-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const formatStatus = (status: string) => status.replace(/_/g, ' ');

const formatDate = (value?: string | null) => (value ? new Date(value).toLocaleDateString() : '-');

const formatDateTime = (value?: string | null) =>
  value ? new Date(value).toLocaleString() : '-';

const formatCurrency = (amount?: number | null) =>
  typeof amount === 'number'
    ? new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
      }).format(amount)
    : '-';

const getPrescriptionMedicationSummary = (prescription: PrescriptionListItemDto) => {
  if (!prescription.items.length) return 'No medications recorded';
  return prescription.items
    .map((item) => [item.medicineName, item.dosage, item.frequency].filter(Boolean).join(' - '))
    .join(', ');
};

const parseAllergies = (allergies: string) =>
  allergies
    .split(',')
    .map((allergy) => allergy.trim())
    .filter(Boolean);

const safeReadonlyArray = <TItem,>(value: readonly TItem[] | undefined): readonly TItem[] =>
  Array.isArray(value) ? value : [];

export default function PatientDetails({
  patient,
  documents = [],
  isLoading,
  isError,
  message,
  success,
  onClose,
}: PatientDetailsProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<PatientDetailsTab>('overview');
  const [history, setHistory] = useState<PatientHistoryState>(emptyHistory);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [historyErrors, setHistoryErrors] = useState<PatientHistoryErrors>({
    medicalRecords: null,
    appointments: null,
    labTests: null,
    radiologyReports: null,
    medications: null,
    bills: null,
  });

  useEffect(() => {
    if (!patient?.id) {
      setHistory(emptyHistory);
      return;
    }

    const hospitalId = getCurrentHospitalId();
    if (!hospitalId) {
      setHistory(emptyHistory);
      setHistoryErrors({
        medicalRecords: 'Select a hospital to load medical records.',
        appointments: 'Select a hospital to load appointments.',
        labTests: 'Select a hospital to load lab tests.',
        radiologyReports: 'Select a hospital to load radiology reports.',
        medications: 'Select a hospital to load medications.',
        bills: 'Select a hospital to load bills.',
      });
      return;
    }

    let isMounted = true;

    const loadPatientHistory = async () => {
      setIsHistoryLoading(true);
      setHistoryErrors({
        medicalRecords: null,
        appointments: null,
        labTests: null,
        radiologyReports: null,
        medications: null,
        bills: null,
      });

      try {
        const [
          medicalRecordsResult,
          appointmentsResult,
          labOrdersResult,
          labHistoryResult,
          radiologyHistoryResult,
          prescriptionHistoryResult,
          financialAccountResult,
          invoiceResult,
        ] = await Promise.allSettled([
          searchMedicalRecords({
            hospitalId,
            patientId: patient.id,
            page: 0,
            size: 20,
            sort: 'recordDate,desc',
          }),
          searchAppointments({
            hospitalId,
            patientId: patient.id,
            page: 0,
            size: 20,
          }),
          labOrdersApi.search({
            patientId: patient.id,
            page: 0,
            size: 20,
            sortBy: 'orderDate',
            sortDirection: 'desc',
          }),
          patientLabHistoryApi.getByPatientId(patient.patientId || patient.id, {
            page: 0,
            size: 20,
            sortBy: 'publishedAt',
            sortDirection: 'desc',
          }),
          radiologyApi.patientHistory(patient.patientId || patient.id),
          getPatientPrescriptionHistory(patient.id, { page: 0, size: 20 }),
          getPatientFinancialAccountByPatient(patient.id),
          searchInvoices({
            patientId: patient.id,
            page: 0,
            size: 20,
            sortBy: 'invoiceDate',
            sortDirection: 'desc',
          }),
        ]);

        if (isMounted) {
          setHistory({
            medicalRecords:
              medicalRecordsResult.status === 'fulfilled' ? medicalRecordsResult.value.content : [],
            appointments:
              appointmentsResult.status === 'fulfilled' ? appointmentsResult.value.content : [],
            labOrders:
              labOrdersResult.status === 'fulfilled'
                ? safeReadonlyArray(labOrdersResult.value.content)
                : [],
            labTests:
              labHistoryResult.status === 'fulfilled'
                ? safeReadonlyArray(labHistoryResult.value.content)
                : [],
            radiologyReports:
              radiologyHistoryResult.status === 'fulfilled'
                ? safeReadonlyArray(radiologyHistoryResult.value.content)
                : [],
            medications:
              prescriptionHistoryResult.status === 'fulfilled'
                ? prescriptionHistoryResult.value.content
                : [],
            financialAccount:
              financialAccountResult.status === 'fulfilled' ? financialAccountResult.value : null,
            invoices: invoiceResult.status === 'fulfilled' ? invoiceResult.value.content : [],
          });
          setHistoryErrors({
            medicalRecords:
              medicalRecordsResult.status === 'rejected' ? 'Unable to load medical records.' : null,
            appointments:
              appointmentsResult.status === 'rejected'
                ? 'Unable to load patient appointments with the current backend search contract.'
                : null,
            labTests:
              labOrdersResult.status === 'rejected' && labHistoryResult.status === 'rejected'
                ? 'Unable to load patient lab reports.'
                : null,
            radiologyReports:
              radiologyHistoryResult.status === 'rejected'
                ? 'Unable to load patient radiology reports.'
                : null,
            medications:
              prescriptionHistoryResult.status === 'rejected'
                ? 'Unable to load patient medications.'
                : null,
            bills:
              financialAccountResult.status === 'rejected' && invoiceResult.status === 'rejected'
                ? 'Unable to load billing information.'
                : null,
          });
        }
      } finally {
        if (isMounted) {
          setIsHistoryLoading(false);
        }
      }
    };

    void loadPatientHistory();

    return () => {
      isMounted = false;
    };
  }, [patient?.id, patient?.patientId]);

  if (message && success === false) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <h2 className="text-lg font-bold text-gray-900">Patient Details</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="p-6 text-center text-red-600 font-semibold">{message}</div>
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
        <div className="bg-white rounded-lg shadow-xl p-8 text-red-500">
          Failed to load patient details.
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: PatientDetailsTab; label: string; icon: typeof User }> = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'medical', label: 'Medical Records', icon: FileText },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'labTests', label: 'Lab Tests', icon: TestTube },
    { id: 'radiology', label: 'Radiology', icon: FileText },
    { id: 'medications', label: 'Medications', icon: Pill },
    { id: 'admissions', label: 'Admissions', icon: Bed },
    { id: 'bills', label: 'Bills', icon: ReceiptText },
  ];
  const allergies = parseAllergies(patient.allergies || '');
  const labResultByOrderId = new Map(history.labTests.map((result) => [result.labOrderId, result]));

  const openLabReportDetails = (orderNumber: string) => {
    onClose();
    navigate(LABORATORY_ROUTES.LAB_ORDER_DETAILS(orderNumber));
  };

  const openRadiologyReportDetails = (orderNumber: string) => {
    onClose();
    navigate(RADIOLOGY_ROUTES.ORDER_DETAILS(orderNumber));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[95vh] overflow-hidden">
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
                <span>
                  ID: <span className="font-mono text-blue-600">{patient.patientId}</span>
                </span>
                <span>Age: {calculateAge(patient.dateOfBirth)} years</span>
                <span>
                  Blood Type: <span className="font-medium text-red-600">{patient.bloodType}</span>
                </span>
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

        <div className="border-b border-gray-200 bg-white">
          <nav className="flex space-x-8 px-6 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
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

        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2 text-gray-400" />
                      <span>{patient.email || 'Not provided'}</span>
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
                      <span>
                        Blood Type: <span className="font-medium">{patient.bloodType}</span>
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Allergies:</span>
                      <div className="mt-1">
                        {allergies.length ? (
                          allergies.map((allergy) => (
                            <span
                              key={allergy}
                              className="inline-block bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs mr-1 mb-1"
                            >
                              {allergy}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-500">None</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <span className="font-medium">Medical History:</span>
                      <p className="mt-1 text-gray-700">{patient.medicalHistory || 'None'}</p>
                    </div>
                  </div>
                </div>
              </div>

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

              <div className="bg-blue-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Identity Documents</h3>
                {documents.length === 0 ? (
                  <p className="text-sm text-gray-500">No identity documents found.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {documents.map((doc) => (
                      <div key={doc.id} className="bg-white rounded-lg p-4 border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">
                            {doc.type.toUpperCase()}
                          </span>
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
                        <p className="text-sm font-mono text-gray-700">{doc.documentNumber}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'medical' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Medical Records</h3>
              {isHistoryLoading ? (
                <p className="text-sm text-gray-500">Loading medical records...</p>
              ) : historyErrors.medicalRecords ? (
                <div className="flex items-center p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  <span>{historyErrors.medicalRecords}</span>
                </div>
              ) : history.medicalRecords.length === 0 ? (
                <p className="text-sm text-gray-500">No medical records found for this patient.</p>
              ) : (
                history.medicalRecords.map((record) => (
                  <div key={record.id} className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <FileText className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {record.recordType.toUpperCase()} Record
                          </h4>
                          <p className="text-sm text-gray-600">
                            Recorded {formatDateTime(record.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {new Date(record.recordDate).toLocaleDateString()}
                        </div>
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(record.status)}`}
                        >
                          {formatStatus(record.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Appointments</h3>
              {isHistoryLoading ? (
                <p className="text-sm text-gray-500">Loading appointments...</p>
              ) : historyErrors.appointments ? (
                <div className="flex items-center p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  <span>{historyErrors.appointments}</span>
                </div>
              ) : history.appointments.length === 0 ? (
                <p className="text-sm text-gray-500">No appointments found for this patient.</p>
              ) : (
                history.appointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="bg-white border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {appointment.reason || 'Appointment'}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {appointment.doctorDTO?.fullName || 'Doctor'}
                            {appointment.departmentDTO
                              ? ` - ${appointment.departmentDTO.name}`
                              : ''}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {new Date(appointment.appointmentDate).toLocaleDateString()} at{' '}
                          {appointment.appointmentTime}
                        </div>
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs ${getStatusColor(appointment.status)}`}
                        >
                          {formatStatus(appointment.status)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'labTests' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Lab Tests</h3>
              {isHistoryLoading ? (
                <p className="text-sm text-gray-500">Loading lab tests...</p>
              ) : historyErrors.labTests ? (
                <div className="flex items-center p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  <span>{historyErrors.labTests}</span>
                </div>
              ) : history.labOrders.length === 0 && history.labTests.length === 0 ? (
                <p className="text-sm text-gray-500">No lab reports found for this patient.</p>
              ) : (
                (history.labOrders.length
                  ? history.labOrders.map((order) => {
                      const publishedResult = labResultByOrderId.get(order.id);
                      const orderItems = safeReadonlyArray(order.items);
                      return {
                        key: order.id,
                        orderNumber: order.orderNumber,
                        orderDate: order.orderDate,
                        title:
                          orderItems.map((item) => item.testNameSnapshot).filter(Boolean).join(', ') ||
                          'Laboratory order',
                        subtitle:
                          orderItems.map((item) => item.testCodeSnapshot).filter(Boolean).join(', ') ||
                          order.priority,
                        status: formatStatus(order.status.toLowerCase()),
                        resultText:
                          publishedResult?.resultText ||
                          publishedResult?.interpretation ||
                          (publishedResult ? 'Published result available' : 'Report details available'),
                        abnormalFlag: publishedResult?.abnormalFlag ?? false,
                        hasPublishedResult: Boolean(publishedResult),
                      };
                    })
                  : history.labTests.map((labTest) => ({
                      key: labTest.resultId,
                      orderNumber: labTest.orderNumber,
                      orderDate: labTest.orderDate,
                      title: labTest.testName,
                      subtitle: `${labTest.orderNumber} - ${labTest.testCode}`,
                      status: 'Published',
                      resultText:
                        labTest.resultText || labTest.interpretation || 'Published result available',
                      abnormalFlag: labTest.abnormalFlag,
                      hasPublishedResult: true,
                    }))).map((labReport) => (
                  <div
                    key={labReport.key}
                    className="bg-white border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-cyan-100 rounded-full flex items-center justify-center">
                          <TestTube className="w-5 h-5 text-cyan-700" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{labReport.title}</h4>
                          <p className="text-sm text-gray-600">
                            {labReport.orderNumber} - {labReport.subtitle}
                          </p>
                          <p className="text-sm text-gray-700 mt-2">
                            {labReport.resultText}
                          </p>
                          <button
                            type="button"
                            onClick={() => openLabReportDetails(labReport.orderNumber)}
                            className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                          >
                            <ExternalLink className="w-4 h-4" />
                            View Lab Report Details
                          </button>
                        </div>
                      </div>
                      <div className="md:text-right text-sm text-gray-600">
                        <div>{formatDate(labReport.orderDate)}</div>
                        <span
                          className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${
                            labReport.abnormalFlag
                              ? 'bg-red-100 text-red-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {labReport.hasPublishedResult
                            ? labReport.abnormalFlag
                              ? 'Abnormal'
                              : 'Normal'
                            : labReport.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'radiology' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Radiology Reports</h3>
              {isHistoryLoading ? (
                <p className="text-sm text-gray-500">Loading radiology reports...</p>
              ) : historyErrors.radiologyReports ? (
                <div className="flex items-center p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  <span>{historyErrors.radiologyReports}</span>
                </div>
              ) : history.radiologyReports.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No radiology reports found for this patient.
                </p>
              ) : (
                history.radiologyReports.map((report) => {
                  const title =
                    report.serviceName || report.testName || report.serviceNumber || 'Radiology report';
                  const summary =
                    report.impression ||
                    report.findings ||
                    report.resultText ||
                    report.recommendation ||
                    'Report details available';
                  const doctorName = report.doctor
                    ? [report.doctor.firstName, report.doctor.lastName].filter(Boolean).join(' ')
                    : '';

                  return (
                    <div
                      key={`${report.orderNumber}-${report.testCode}-${report.serviceNumber ?? ''}`}
                      className="bg-white border border-gray-200 rounded-lg p-6"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                            <FileText className="w-5 h-5 text-indigo-700" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{title}</h4>
                            <p className="text-sm text-gray-600">
                              {report.orderNumber}
                              {report.serviceNumber ? ` - ${report.serviceNumber}` : ''}
                              {report.category ? ` - ${report.category}` : ''}
                            </p>
                            {doctorName && (
                              <p className="text-sm text-gray-600 mt-1">Doctor: {doctorName}</p>
                            )}
                            <p className="text-sm text-gray-700 mt-2">{summary}</p>
                            <button
                              type="button"
                              onClick={() => openRadiologyReportDetails(report.orderNumber)}
                              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                            >
                              <ExternalLink className="w-4 h-4" />
                              View Radiology Report Details
                            </button>
                          </div>
                        </div>
                        <div className="md:text-right text-sm text-gray-600">
                          <div>{formatDate(report.orderDate)}</div>
                          <span
                            className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${
                              report.approvedAt
                                ? 'bg-green-100 text-green-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {report.approvedAt ? 'Approved' : 'Report Available'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'medications' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Medications</h3>
              {isHistoryLoading ? (
                <p className="text-sm text-gray-500">Loading medications...</p>
              ) : historyErrors.medications ? (
                <div className="flex items-center p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  <span>{historyErrors.medications}</span>
                </div>
              ) : history.medications.length === 0 ? (
                <p className="text-sm text-gray-500">No prescriptions or medications found for this patient.</p>
              ) : (
                history.medications.map((prescription) => (
                  <div
                    key={prescription.id}
                    className="bg-white border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
                          <Pill className="w-5 h-5 text-violet-700" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {prescription.prescriptionNumber}
                          </h4>
                          <p className="text-sm text-gray-700 mt-1">
                            {getPrescriptionMedicationSummary(prescription)}
                          </p>
                          {prescription.notes && (
                            <p className="text-sm text-gray-600 mt-2">{prescription.notes}</p>
                          )}
                        </div>
                      </div>
                      <div className="md:text-right text-sm text-gray-600">
                        <div>{formatDate(prescription.prescribedAt)}</div>
                        <span
                          className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${getStatusColor(
                            prescription.status.toLowerCase()
                          )}`}
                        >
                          {formatStatus(prescription.status.toLowerCase())}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'admissions' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Admissions</h3>
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex items-start space-x-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <Bed className="w-5 h-5 text-purple-700" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Admission information</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      No patient-specific admissions search contract is available in the current
                      frontend baseline. IPD entry remains available from the patient list action.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bills' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Bills</h3>
              {isHistoryLoading ? (
                <p className="text-sm text-gray-500">Loading bills...</p>
              ) : historyErrors.bills ? (
                <div className="flex items-center p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  <span>{historyErrors.bills}</span>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-6">
                    <h4 className="font-medium text-gray-900">Patient Financial Account</h4>
                    {history.financialAccount ? (
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 text-sm">
                        <div>
                          <span className="text-gray-500">PFA Number</span>
                          <p className="font-mono text-blue-700">{history.financialAccount.pfaNumber}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Status</span>
                          <p className="font-medium">{formatStatus(history.financialAccount.status.toLowerCase())}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Outstanding</span>
                          <p className="font-medium">
                            {formatCurrency(history.financialAccount.outstandingAmount)}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-500">Advance</span>
                          <p className="font-medium">
                            {formatCurrency(history.financialAccount.advanceBalance)}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 mt-2">
                        No patient financial account found.
                      </p>
                    )}
                  </div>

                  {history.invoices.length === 0 ? (
                    <p className="text-sm text-gray-500">No invoices found for this patient.</p>
                  ) : (
                    history.invoices.map((invoice) => (
                      <div
                        key={invoice.id}
                        className="bg-white border border-gray-200 rounded-lg p-6"
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="flex items-start space-x-3">
                            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                              <ReceiptText className="w-5 h-5 text-emerald-700" />
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900">
                                {invoice.invoiceNumber}
                              </h4>
                              <p className="text-sm text-gray-600">
                                Net payable {formatCurrency(invoice.netPayableAmount)} - Outstanding{' '}
                                {formatCurrency(invoice.outstandingAmount)}
                              </p>
                            </div>
                          </div>
                          <div className="md:text-right text-sm text-gray-600">
                            <div>{formatDate(invoice.invoiceDate)}</div>
                            <span
                              className={`inline-block mt-1 px-2 py-1 rounded-full text-xs ${getStatusColor(
                                invoice.status.toLowerCase()
                              )}`}
                            >
                              {formatStatus(invoice.status.toLowerCase())}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
