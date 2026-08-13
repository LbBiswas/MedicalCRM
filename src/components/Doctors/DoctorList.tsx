import { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Search,
  Filter,
  User,
  Phone,
  Mail,
  Edit,
  Trash2,
  Eye,
  Stethoscope,
  Award,
  DollarSign,
  X,
  Loader2,
} from 'lucide-react';
import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import type { ApiPage, DoctorDto, SpecializationDto } from '../../types/api';
import { deleteDoctor, getDoctors, searchSpecializations, doctorStats } from '../../services/api';
import { getCurrentHospitalId, setCurrentHospitalId } from '../../utils/hospitalManager';

type SpecializationOption = SpecializationDto & {
  departmentDTO?: {
    id: string;
    name: string;
    active: boolean;
  } | null;
};

type ApiErrorLike = {
  readonly response?: {
    readonly data?: {
      readonly message?: string;
      readonly error?: string;
    };
  };
  readonly message?: string;
};

const getErrorMessage = (error: unknown, fallback: string): string => {
  const apiError = error as ApiErrorLike;
  return (
    apiError.response?.data?.message ??
    apiError.response?.data?.error ??
    apiError.message ??
    fallback
  );
};

interface DoctorStats {
  totalDoctors: number;
  activeDoctors: number;
  inactiveDoctors: number;
}

interface DoctorListProps {
  onAddDoctor: () => void;
  onEditDoctor: (doctorId: string) => void;
}

export default function DoctorList({ onAddDoctor, onEditDoctor }: DoctorListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('all');
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorDto | null>(null);
  const [hospitalId, setHospitalId] = useState(() => getCurrentHospitalId() || '');

  // Ref for infinite scroll
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const queryClient = useQueryClient();

  const deleteDoctorMutation = useMutation({
    mutationFn: (doctorId: string) => deleteDoctor(doctorId),
    onSuccess: () => {
      toast.success('Doctor deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['doctors'] });
      queryClient.invalidateQueries({ queryKey: ['doctorStats', hospitalId] });
      setSelectedDoctor(null);
      refetch();
    },
    onError: (error: unknown) =>
      toast.error(getErrorMessage(error, 'Failed to delete doctor. Please try again.')),
  });

  const handleDeleteDoctor = (doctor: DoctorDto) => {
    const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`.trim();
    const confirmed = window.confirm(
      `Delete ${doctorName}? This will deactivate the doctor record.`
    );
    if (!confirmed) return;
    deleteDoctorMutation.mutate(doctor.id);
  };

  // Listen for hospital change events
  useEffect(() => {
    const handleHospitalChange = (event: CustomEvent) => {
      const newHospitalCode = event.detail?.hospitalCode;
      if (newHospitalCode && newHospitalCode !== hospitalId) {
        setHospitalId(newHospitalCode);
      }
    };

    window.addEventListener('hospitalChange', handleHospitalChange as EventListener);

    return () => {
      window.removeEventListener('hospitalChange', handleHospitalChange as EventListener);
    };
  }, [hospitalId, queryClient]);

  useEffect(() => {
    setCurrentHospitalId(hospitalId);
  }, [hospitalId]);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: specializationResponse } = useQuery<ApiPage<SpecializationOption>>({
    queryKey: ['specializations', 'mdm', 'doctor-list-filter', hospitalId],
    queryFn: () =>
      searchSpecializations({
        status: 'ACTIVE',
        page: 0,
        size: 100,
        sortBy: 'name',
        sortDirection: 'asc',
      }),
    enabled: !!hospitalId,
  });

  const { data: stats } = useQuery<DoctorStats>({
    queryKey: ['doctorStats', hospitalId],
    queryFn: async () => (await doctorStats(hospitalId)) as unknown as DoctorStats,
    enabled: !!hospitalId,
  });

  const specializations = specializationResponse?.content || [];

  const {
    data: doctorsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['doctors', hospitalId, debouncedSearchTerm, specializationFilter],
    queryFn: ({ pageParam = 0 }) =>
      getDoctors({
        page: pageParam,
        size: 10,
        search: debouncedSearchTerm,
        specializationId: specializationFilter === 'all' ? undefined : specializationFilter,
        hospitalId,
      }),
    getNextPageParam: (lastPage, pages) => {
      if (lastPage?.last) return undefined;
      return pages.length;
    },
    initialPageParam: 0,
  });

  const allDoctors =
    doctorsData?.pages
      ?.flatMap((page) => page?.content || [])
      ?.filter((doctor) => doctor && doctor.id) || [];
  const totalElements = doctorsData?.pages?.[0]?.totalElements || 0;

  useEffect(() => {
    if (!loadMoreRef.current || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsLoadingMore(true);
          fetchNextPage().finally(() => setIsLoadingMore(false));
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  useEffect(() => {
    refetch();
  }, [debouncedSearchTerm, specializationFilter, refetch]);

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-gray-500">Loading doctors...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-red-500">Error loading doctors. Please try again.</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doctors</h1>
          <p className="text-gray-600">Manage hospital doctors and their information</p>
        </div>
        <button
          onClick={onAddDoctor}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Doctor</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Doctors</p>
              <p className="text-2xl font-bold text-gray-900">{stats?.totalDoctors}</p>
            </div>
            <User className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Specializations</p>
              <p className="text-2xl font-bold text-green-600">{specializations.length}</p>
            </div>
            <Stethoscope className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Experience Years</p>
              <p className="text-2xl font-bold text-purple-600">
                {allDoctors.length > 0
                  ? Math.round(
                      allDoctors.reduce(
                        (sum: number, doctor: DoctorDto) => sum + (doctor.experienceYears || 0),
                        0
                      ) / allDoctors.length
                    )
                  : 0}
              </p>
            </div>
            <Award className="w-8 h-8 text-purple-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Consultation</p>
              <p className="text-2xl font-bold text-orange-600">
                ₹
                {allDoctors.filter((d) => d?.consultationCharge).length > 0
                  ? Math.round(
                      allDoctors
                        .filter((d) => d?.consultationCharge)
                        .reduce(
                          (sum: number, d: DoctorDto) => sum + (d.consultationCharge || 0),
                          0
                        ) / allDoctors.filter((d) => d?.consultationCharge).length
                    )
                  : 0}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-orange-600" />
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
              placeholder="Search doctors by name, specialization, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={specializationFilter}
                onChange={(e) => {
                  setSpecializationFilter(e.target.value);
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Specializations</option>
                {specializations.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.speciality}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allDoctors.map((doctor: DoctorDto, index: number) => (
          <div
            key={`${doctor.id}-${index}`}
            className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Dr. {doctor?.firstName || ''} {doctor?.lastName || ''}
                  </h3>
                  <p className="text-sm text-blue-600 font-medium">
                    {doctor?.specializations?.[0]?.speciality || 'General'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => doctor && setSelectedDoctor(doctor)}
                  className="text-gray-400 hover:text-blue-600 p-1 rounded transition-colors"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => doctor?.id && onEditDoctor(doctor.id)}
                  className="text-gray-400 hover:text-green-600 p-1 rounded transition-colors"
                  title="Edit Doctor"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => doctor && handleDeleteDoctor(doctor)}
                  disabled={deleteDoctorMutation.isPending}
                  className="text-gray-400 hover:text-red-600 p-1 rounded transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                  title="Delete Doctor"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center text-sm text-gray-600">
                <Mail className="w-4 h-4 mr-2" />
                <span>{doctor?.email || 'N/A'}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Phone className="w-4 h-4 mr-2" />
                <span>{doctor?.phone || 'N/A'}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Award className="w-4 h-4 mr-2" />
                <span>{doctor?.experienceYears || 0} years experience</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <DollarSign className="w-4 h-4 mr-2" />
                <span className="font-medium text-green-600">
                  ₹{doctor?.consultationCharge || 0} consultation
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">
                  License: {doctor?.degrees?.[0]?.licenseCode || 'N/A'}
                </span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {doctor?.departmentDTO?.name || 'Not Assigned'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Infinite Scroll Trigger */}
      {hasNextPage && (
        <div ref={loadMoreRef} className="flex justify-center py-4">
          {(isFetchingNextPage || isLoadingMore) && (
            <div className="flex items-center space-x-2">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span className="text-gray-600">Loading more doctors...</span>
            </div>
          )}
        </div>
      )}

      {/* No More Data Message */}
      {/* {!hasNextPage && allDoctors.length > 0 && (
        <div className="text-center py-4">
          <p className="text-gray-500">You've reached the end of the list</p>
          <p className="text-sm text-gray-400">Showing all {allDoctors.length} doctors</p>
        </div>
      )} */}

      {allDoctors.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <div className="text-gray-500">No doctors found matching your criteria.</div>
        </div>
      )}

      {/* Results Summary */}
      {allDoctors.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="text-center">
            <div className="text-sm text-gray-600">
              Showing {allDoctors.length} of {totalElements} doctors
              {(debouncedSearchTerm || specializationFilter !== 'all') && (
                <span className="ml-2 text-blue-600">(filtered)</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Doctor Detail Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
                  </h2>
                  <p className="text-sm text-gray-500">Doctor Details</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Personal Information</h3>
                  <div className="space-y-3 text-sm">
                    <p>
                      <span className="font-medium">Name:</span> Dr. {selectedDoctor.firstName}{' '}
                      {selectedDoctor.lastName}
                    </p>
                    <p>
                      <span className="font-medium">Email:</span> {selectedDoctor.email}
                    </p>
                    <p>
                      <span className="font-medium">Phone:</span> {selectedDoctor.phone}
                    </p>
                    <p>
                      <span className="font-medium">Hospital ID:</span> {selectedDoctor.hospitalId}
                    </p>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">
                    Professional Information
                  </h3>
                  <div className="space-y-3 text-sm">
                    <p>
                      <span className="font-medium">Specializations:</span>
                      {selectedDoctor.specializations?.map((spec) => spec.speciality).join(', ') ||
                        'N/A'}
                    </p>
                    <p>
                      <span className="font-medium">Department:</span>{' '}
                      {selectedDoctor.departmentDTO?.name || 'Not Assigned'}
                    </p>
                    <p>
                      <span className="font-medium">Experience:</span>{' '}
                      {selectedDoctor.experienceYears} years
                    </p>
                    <p>
                      <span className="font-medium">Consultation Charge:</span>{' '}
                      <span className="text-green-600 font-semibold">
                        ₹{selectedDoctor.consultationCharge}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Degrees Section */}
              {selectedDoctor.degrees && selectedDoctor.degrees.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">
                    Educational Qualifications
                  </h3>
                  <div className="space-y-3">
                    {selectedDoctor.degrees.map((degree) => (
                      <div key={degree.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <p>
                            <span className="font-medium">Degree:</span> {degree.degreeName}
                          </p>
                          <p>
                            <span className="font-medium">Institute:</span> {degree.institute}
                          </p>
                          <p>
                            <span className="font-medium">Year:</span> {degree.yearOfPassing}
                          </p>
                          <p>
                            <span className="font-medium">License:</span> {degree.licenseCode}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
