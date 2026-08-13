import { useState, useEffect, useMemo } from 'react';

type PatientListItem = {
  patientDTO: any;
  patientDocumentDTO: any[];
};
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Filter, Edit, Trash2, Eye, Bed } from 'lucide-react';
import { Patient } from '../../types';
import PatientDetails from './PatientDetails';
import PatientForm from './PatientForm';
import { deletePatient, getPatients, getPatient, getMasters } from '../../services/api';
import { getCurrentHospitalId, setCurrentHospitalId } from '../../utils/hospitalManager';
import type { ApiPayload } from '../../types/api';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

interface PatientListProps {
  onPatientSelect: (patient: Patient) => void;
  onAddPatient: () => void;
}

export default function PatientList({ onAddPatient }: PatientListProps) {
  const [editingPatient, setEditingPatient] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGender, setFilterGender] = useState('all');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [hospitalId, setHospitalId] = useState<string>('');
  const [genderOptions, setGenderOptions] = useState<any[]>([]);
  const queryClient = useQueryClient();

  // Debounce search term
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  useEffect(() => {
    setHospitalId(getCurrentHospitalId() || '');
  }, []);

  useEffect(() => {
    const handleHospitalChange = (event: CustomEvent) => {
      const newHospitalCode = event.detail?.hospitalCode;
      if (newHospitalCode && newHospitalCode !== hospitalId) {
        setHospitalId(newHospitalCode);
        setPage(0);
        setCurrentHospitalId(newHospitalCode);
      }
    };

    window.addEventListener('hospitalChange', handleHospitalChange as any);

    return () => {
      window.removeEventListener('hospitalChange', handleHospitalChange as any);
    };
  }, [hospitalId]);

  useEffect(() => {
    getMasters('GENDER', { hospitalId: getCurrentHospitalId() || undefined, active: true })
      .then((res) => {
        const activeGenders = (res || [])
          .filter((g: any) => g.active)
          .sort((a: any, b: any) => a.commonSrlNo - b.commonSrlNo);
        setGenderOptions(activeGenders);
      })
      .catch(() => {
        toast.error('Failed to load gender options for filter.');
      });
  }, []);

  const deleteMutation = useMutation({
    mutationFn: deletePatient,
    onSuccess: () => {
      toast.success('Patient deleted successfully.');
      queryClient.invalidateQueries({ queryKey: ['patients'] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to delete patient.');
    },
  });

  const handleDeletePatient = (patient: any) => {
    const patientName =
      [patient.firstName, patient.lastName].filter(Boolean).join(' ').trim() ||
      patient.patientId ||
      'this patient';
    if (
      !window.confirm(
        `Delete ${patientName}? This will remove the patient from active patient lists.`
      )
    ) {
      return;
    }
    deleteMutation.mutate(patient.id);
  };

  const selectedGenderCode = useMemo(() => {
    if (filterGender === 'all') return '';
    const genderOption = genderOptions.find(
      (g) => g.commonDesc?.toLowerCase().trim() === filterGender.toLowerCase().trim()
    );
    return genderOption?.commonCode || '';
  }, [filterGender, genderOptions]);

  const queryBody: ApiPayload = {
    page,
    size,
    hospitalId,
  };
  if (selectedGenderCode) {
    queryBody.genderCode = selectedGenderCode;
  }
  if (debouncedSearchTerm.trim()) {
    queryBody.search = debouncedSearchTerm.trim();
  }
  const {
    data: patientData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['patients', page, size, hospitalId, debouncedSearchTerm, selectedGenderCode],
    queryFn: () => getPatients(queryBody),
    staleTime: 1000 * 60,
    enabled: !!hospitalId,
  });

  let patients: PatientListItem[] = [];
  let totalPages = 1;
  let totalElements = 0;
  if (patientData) {
    if (Array.isArray(patientData)) {
      patients = patientData;
      totalElements = patients.length;
    } else if (typeof patientData === 'object' && 'content' in patientData) {
      patients = (patientData as any).content || [];
      totalPages = (patientData as any).totalPages || 1;
      totalElements = (patientData as any).totalElements || patients.length;
    }
  }

  const calculateAge = (dateOfBirth: string) => {
    if (!dateOfBirth) return '';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const {
    data: selectedPatientData,
    isLoading: isPatientLoading,
    isError: isPatientError,
    error: patientError,
  } = useQuery({
    queryKey: ['patient-details', selectedPatientId],
    queryFn: () => (selectedPatientId ? getPatient(selectedPatientId) : null),
    enabled: !!selectedPatientId,
    retry: false,
  });

  useEffect(() => {
    if (isPatientError && patientError) {
      const msg =
        (patientError as any)?.response?.data?.message ||
        patientError?.message ||
        'Failed to fetch patient details.';
      toast.error(msg);
    }
  }, [isPatientError, patientError]);

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
          <p className="text-gray-600">Manage patient records and information</p>
        </div>
        <button
          onClick={onAddPatient}
          className="w-full sm:w-auto shrink-0 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Patient</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col gap-4 md:flex-row">
          <div className="min-w-0 flex-1 relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search patients by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <Filter className="w-5 h-5 shrink-0 text-gray-400" />
            <select
              onChange={(e) => setFilterGender(e.target.value)}
              className="min-w-0 flex-1 md:flex-none border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={filterGender}
            >
              <option value="all">All Genders</option>
              {genderOptions.map((option) => (
                <option key={option.id} value={option.commonDesc?.trim().toLowerCase()}>
                  {option.commonDesc?.trim()}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Patients Table with React Query states */}
      <div className="w-full max-w-full bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="text-center py-12 text-gray-500">Loading patients...</div>
        ) : isError ? (
          <div className="text-center py-12 text-red-500">Failed to load patients.</div>
        ) : (
          <div className="w-full max-w-full overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Age/Gender
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Blood Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Updated
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {patients.map((item: PatientListItem) => {
                  const p = item.patientDTO;
                  return (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {p.firstName} {p.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: <span className="font-mono text-blue-600">{p.patientId}</span>
                          </div>
                          <div className="text-xs text-gray-400">
                            Documents: {item.patientDocumentDTO?.length || 0} verified
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{p.email}</div>
                        <div className="text-sm text-gray-500">{p.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {calculateAge(p.dateOfBirth)} years
                        </div>
                        <div className="text-sm text-gray-500 capitalize">
                          {p.genderCode?.commonDesc || ''}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {p.bloodTypeCode?.commonDesc || ''}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {p.createdDate ? new Date(p.createdDate).toLocaleDateString() : ''}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => setSelectedPatientId(p.id)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              window.location.href = `/patients/${p.id}/ipd-entry`;
                            }}
                            className="text-purple-600 hover:text-purple-900 p-1 rounded transition-colors"
                            title="IPD Entry"
                          >
                            <Bed className="w-4 h-4" />
                          </button>
                          <button
                            className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                            title="Edit Patient"
                            onClick={async () => {
                              try {
                                const res = await getPatient(p.id);
                                setEditingPatient({
                                  ...res.patientDTO,
                                  documents: res.patientDocumentDTO,
                                });
                              } catch (err: any) {
                                toast.error(
                                  err?.response?.data?.message ||
                                    err?.message ||
                                    'Failed to fetch patient for editing.'
                                );
                              }
                            }}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            className="text-red-600 hover:text-red-900 p-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Delete Patient"
                            onClick={() => handleDeletePatient(p)}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && !isError && patients.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">
              {(() => {
                const hasSearch = debouncedSearchTerm.trim() !== '';
                const hasGenderFilter = filterGender !== 'all';

                if (hasSearch && hasGenderFilter) {
                  return `No patients found matching "${debouncedSearchTerm}" with gender "${filterGender}".`;
                } else if (hasSearch) {
                  return `No patients found matching "${debouncedSearchTerm}".`;
                } else if (hasGenderFilter) {
                  return `No ${filterGender} patients found.`;
                } else {
                  return 'No patients found.';
                }
              })()}
            </div>
            {(debouncedSearchTerm.trim() !== '' || filterGender !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterGender('all');
                }}
                className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap justify-end items-center mt-4 gap-2">
        <button
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={page === 0}
          className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-sm">
          Page {page + 1} of {totalPages}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          disabled={page >= totalPages - 1}
          className="px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
        >
          Next
        </button>
        <select
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
          className="border border-gray-300 rounded px-2 py-1"
        >
          {[5, 10, 20, 50].map((s) => (
            <option key={s} value={s}>
              {s} / page
            </option>
          ))}
        </select>
        <span className="text-xs text-gray-500">Total: {totalElements}</span>
      </div>

      {/* Patient Details Modal */}
      {selectedPatientId && (
        <PatientDetails
          patient={selectedPatientData?.patientDTO}
          documents={selectedPatientData?.patientDocumentDTO}
          isLoading={isPatientLoading}
          isError={isPatientError}
          onClose={() => setSelectedPatientId(null)}
        />
      )}

      {/* Patient Edit Modal */}
      {editingPatient && (
        <PatientForm
          patient={editingPatient}
          onSave={() => {
            setEditingPatient(null);
          }}
          onCancel={() => setEditingPatient(null)}
        />
      )}
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </div>
  );
}
