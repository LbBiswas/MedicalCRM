import { useState, useEffect, useRef } from 'react';
import { Plus, Search, Building2, User, Phone, MapPin, Edit, Trash2, X, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { Department } from '../../types';
import { getDepartments, deleteDepartment } from '../../services/api';
import { getCurrentHospitalCode } from '../../utils/hospitalManager';
import DepartmentForm from './DepartmentForm';

const mockHeadDoctors: Record<string, string> = {};

interface DepartmentSearchParams {
  hospitalId: string;
  page: number;
  size: number;
  sort?: string[];
  search?: string;
}

interface ExtendedDepartment extends Department {
  deptId: string;
  doctorCount?: number;
  patientCount?: number;
  patientCountToday?: number;
}

export default function DepartmentList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<ExtendedDepartment | null>(null);
  const [showDepartmentForm, setShowDepartmentForm] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<ExtendedDepartment | null>(null);
  const [hospitalCode, setHospitalCode] = useState(() => getCurrentHospitalCode() || 'HOSP1');
  
  // Ref for infinite scroll
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  const queryClient = useQueryClient();

  // Listen for hospital change events
  useEffect(() => {
    const handleHospitalChange = (event: CustomEvent) => {
      const newHospitalCode = event.detail?.hospitalCode;
      if (newHospitalCode && newHospitalCode !== hospitalCode) {
        setHospitalCode(newHospitalCode);
        console.log('DepartmentList: Hospital changed to', newHospitalCode);
      }
    };

    // Cast to any to handle TypeScript event listener typing
    window.addEventListener('hospitalChange', handleHospitalChange as EventListener);
    
    return () => {
      window.removeEventListener('hospitalChange', handleHospitalChange as EventListener);
    };
  }, [hospitalCode, queryClient]);

  // Sync with sessionStorage when hospitalCode changes
  useEffect(() => {
    sessionStorage.setItem('hospitalCode', hospitalCode);
  }, [hospitalCode]);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const {
    data: departmentsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
    refetch
  } = useInfiniteQuery({
    queryKey: ['departments', hospitalCode, debouncedSearchTerm],
    queryFn: ({ pageParam = 0 }) => {
      const searchParams: DepartmentSearchParams = {
        hospitalId: hospitalCode,
        page: pageParam,
        size: 10, 
        sort: ['name'],
        search: debouncedSearchTerm || undefined
      };
      return getDepartments(searchParams);
    },
    getNextPageParam: (lastPage, pages) => {
      const totalPages = lastPage?.data?.totalPages || lastPage?.totalPages;
      if (pages.length >= totalPages) return undefined;
      return pages.length; 
    },
    initialPageParam: 0,
  });

  const allDepartments = departmentsData?.pages
    ?.flatMap(page => {
      const content = page?.data?.content || page?.data || [];
      return Array.isArray(content) ? content : [];
    })
    ?.filter(dept => dept && (dept.id || dept.deptId)) || [];
  
  const totalElements = departmentsData?.pages?.[0]?.data?.totalElements || 
                       departmentsData?.pages?.[0]?.totalElements || 
                       allDepartments.length;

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
  }, [debouncedSearchTerm, refetch]);

  const deleteDepartmentMutation = useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      toast.success('Department deleted successfully');
    },
    onError: (error: unknown) => {
      const message =
        error && typeof error === 'object' && 'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(message || 'Failed to delete department');
    },
  });

  const handleDeleteDepartment = (departmentId: string) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      deleteDepartmentMutation.mutate(departmentId);
    }
  };

  const handleEditDepartment = (department: ExtendedDepartment) => {
    setEditingDepartment(department);
    setShowDepartmentForm(true);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <div className="text-gray-600">Loading departments...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">Error loading departments: {error.message}</div>
          <div className="text-sm text-gray-500 mb-4">Check console for more details</div>
          <button 
            onClick={() => queryClient.invalidateQueries({ queryKey: ['departments'] })}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
          <p className="text-gray-600">Manage hospital departments and their information</p>
        </div>
        <button
          onClick={() => setShowDepartmentForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Department</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search departments by name, description, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {allDepartments.map((department: ExtendedDepartment, index: number) => {
          const stats = {
            doctors: department.doctorCount || 0,
            patients: department.patientCount || 0,
            appointments: department.patientCountToday || 0
          };
          const headDoctor = department.headDoctorId ? mockHeadDoctors[department.headDoctorId] : null;
          const deptId = department.deptId || department.id;
          
          return (
            <div
              key={`${deptId}-${index}`}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedDepartment(department)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{department?.name || 'N/A'}</h3>
                    <p className="text-sm text-gray-500 flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {department?.location || 'N/A'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditDepartment(department);
                    }}
                    className="text-gray-400 hover:text-blue-600 p-1 rounded transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteDepartment(deptId);
                    }}
                    className="text-gray-400 hover:text-red-600 p-1 rounded transition-colors"
                    disabled={deleteDepartmentMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{department?.description || 'No description available'}</p>

              {headDoctor && (
                <div className="flex items-center text-sm text-gray-600 mb-4">
                  <User className="w-4 h-4 mr-2" />
                  <span>Head: {headDoctor}</span>
                </div>
              )}

              <div className="flex items-center text-sm text-gray-600 mb-4">
                <Phone className="w-4 h-4 mr-2" />
                <span>{department?.phone || 'N/A'}</span>
              </div>

              {/* Department Stats */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{stats.doctors}</div>
                  <div className="text-xs text-gray-500">Doctors</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{stats.patients}</div>
                  <div className="text-xs text-gray-500">Patients</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-900">{stats.appointments}</div>
                  <div className="text-xs text-gray-500">Today</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Infinite Scroll Trigger */}
      {hasNextPage && (
        <div 
          ref={loadMoreRef} 
          className="flex justify-center py-4"
        >
          {(isFetchingNextPage || isLoadingMore) && (
            <div className="flex items-center space-x-2">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span className="text-gray-600">Loading more departments...</span>
            </div>
          )}
        </div>
      )}

      {/* No More Data Message */}
      {/* {!hasNextPage && allDepartments.length > 0 && (
        <div className="text-center py-4">
          <p className="text-gray-500">You've reached the end of the list</p>
          <p className="text-sm text-gray-400">Showing all {allDepartments.length} departments</p>
        </div>
      )} */}

      {allDepartments.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <div className="text-gray-500 mb-4">No departments found matching your search.</div>
          <div className="text-sm text-gray-400">
            {debouncedSearchTerm ? `Search term: "${debouncedSearchTerm}"` : 'Try adjusting your search terms'}
          </div>
        </div>
      )}

      {/* Results Summary */}
      {allDepartments.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="text-center">
            <div className="text-sm text-gray-600">
              Showing {allDepartments.length} of {totalElements} departments
              {debouncedSearchTerm && (
                <span className="ml-2 text-blue-600">(filtered)</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Department Detail Modal */}
      {selectedDepartment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{selectedDepartment?.name || 'N/A'}</h2>
                  <p className="text-sm text-gray-500">Department Details</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedDepartment(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Department Information</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <p className="text-sm text-gray-900 mt-1">{selectedDepartment?.description || 'No description available'}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Location</label>
                      <p className="text-sm text-gray-900 mt-1 flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                        {selectedDepartment?.location || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Phone</label>
                      <p className="text-sm text-gray-900 mt-1 flex items-center">
                        <Phone className="w-4 h-4 mr-2 text-gray-400" />
                        {selectedDepartment?.phone || 'N/A'}
                      </p>
                    </div>
                  </div>
                  {selectedDepartment?.headDoctorId && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Head of Department</label>
                      <p className="text-sm text-gray-900 mt-1 flex items-center">
                        <User className="w-4 h-4 mr-2 text-gray-400" />
                        {mockHeadDoctors[selectedDepartment.headDoctorId] || 'N/A'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Department Statistics</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-gray-900">{selectedDepartment?.doctorCount || 0}</div>
                    <div className="text-sm text-gray-500">Doctors</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-gray-900">{selectedDepartment?.patientCount || 0}</div>
                    <div className="text-sm text-gray-500">Total Patients</div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-gray-900">{selectedDepartment?.patientCountToday || 0}</div>
                    <div className="text-sm text-gray-500">Today's Patients</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Department Form */}
      {showDepartmentForm && (
        <DepartmentForm
          department={editingDepartment || undefined}
          onSave={() => {
            setShowDepartmentForm(false);
            setEditingDepartment(null);
            queryClient.invalidateQueries({ queryKey: ['departments'] });
          }}
          onCancel={() => {
            setShowDepartmentForm(false);
            setEditingDepartment(null);
          }}
        />
      )}
    </div>
  );
}
