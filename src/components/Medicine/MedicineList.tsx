import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Filter,
  Pill,
  AlertTriangle,
  Package,
  Edit,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getMedicine, getMedicineById, getMasters } from '../../services/api';
import MedicineForm from './MedicineForm';

// Medicine Form Wrapper Component to handle edit mode
function MedicineFormWrapper({
  medicineId,
  onSave,
  onCancel,
}: {
  medicineId?: string | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const {
    data: medicineData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['medicine', medicineId],
    queryFn: () => getMedicineById(medicineId!),
    enabled: !!medicineId,
  });

  if (medicineId && isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-6">
          <div className="text-center">Loading medicine data...</div>
        </div>
      </div>
    );
  }

  if (medicineId && error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg p-6">
          <div className="text-center text-red-500">Error loading medicine data</div>
          <button onClick={onCancel} className="mt-4 px-4 py-2 bg-gray-300 rounded">
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <MedicineForm
      medicine={medicineId ? medicineData?.data : undefined}
      onSave={onSave}
      onCancel={onCancel}
    />
  );
}

interface MedicineBatch {
  batchId: string;
  batchNumber: string;
  expiryDate: string;
  remainingQuantity: number;
  previousQuantity: number;
  purchaseDate: string;
  sellPrice: number;
  taxes: unknown[];
  totalTaxAmount: number;
  netAmount: number;
  expired: boolean;
  lowStock: boolean;
}

interface MedicineData {
  id: string;
  hospitalId: string;
  name: string;
  description: string;
  genericName: string;
  manufacturer: string;
  category: string;
  totalQuantity: number;
  activeBatches: MedicineBatch[];
  transactions: unknown[];
}

interface CategoryData {
  id: number;
  commonCode: string;
  commonDesc: string;
  commonTypeDesc: string;
  parentCommonCode: string;
  commonSrlNo: number;
  editable: number;
  active: boolean;
}

interface MedicineResponse {
  content: MedicineData[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export default function MedicineList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [showMedicineForm, setShowMedicineForm] = useState(false);
  const [editingMedicineId, setEditingMedicineId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [hospitalCode, setHospitalCode] = useState(
    () => sessionStorage.getItem('hospitalCode') || 'HOSP3'
  );

  const queryClient = useQueryClient();

  // Listen for hospital change events
  useEffect(() => {
    const handleHospitalChange = (event: CustomEvent) => {
      const newHospitalCode = event.detail?.hospitalCode;
      if (newHospitalCode && newHospitalCode !== hospitalCode) {
        setHospitalCode(newHospitalCode);
        setCurrentPage(0); // Reset to first page when hospital changes
      }
    };

    window.addEventListener('hospitalChange', handleHospitalChange as EventListener);

    return () => {
      window.removeEventListener('hospitalChange', handleHospitalChange as EventListener);
    };
  }, [hospitalCode, queryClient]);

  // Sync with sessionStorage on mount and when hospitalCode changes
  useEffect(() => {
    sessionStorage.setItem('hospitalCode', hospitalCode);
  }, [hospitalCode]);

  // API call to get medicines
  const {
    data: medicineResponse,
    isLoading,
    error,
  } = useQuery<MedicineResponse>({
    queryKey: ['medicines', hospitalCode, currentPage, pageSize, debouncedSearchTerm],
    queryFn: () =>
      getMedicine({
        page: currentPage,
        size: pageSize,
        search: debouncedSearchTerm,
        hospitalId: hospitalCode,
      }),
  });

  // Fetch medicine categories
  const { data: categoriesResponse, isLoading: categoriesLoading } = useQuery({
    queryKey: ['medicineCategories'],
    queryFn: () => getMasters('MEDICINE_CATEGORY'),
  });

  const apiCategories = categoriesResponse || [];

  // Debounce search term and reset filters when search changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(0); // Reset to first page when search changes

      // Check if search term is a stock-related term first
      const stockTerms = ['low stock', 'out of stock', 'available', 'in stock'];
      const isStockSearch = stockTerms.some((term) =>
        searchTerm.toLowerCase().includes(term.toLowerCase())
      );

      if (isStockSearch) {
        // Handle stock-related searches
        if (searchTerm.toLowerCase().includes('low stock')) {
          setStockFilter('low');
          setCategoryFilter('all'); // Reset category filter
        } else if (searchTerm.toLowerCase().includes('out of stock')) {
          setStockFilter('out-of-stock');
          setCategoryFilter('all'); // Reset category filter
        } else if (
          searchTerm.toLowerCase().includes('available') ||
          searchTerm.toLowerCase().includes('in stock')
        ) {
          setStockFilter('available');
          setCategoryFilter('all'); // Reset category filter
        }
      } else if (searchTerm.trim()) {
        // If not a stock search, check for category matches
        const matchingCategory = apiCategories.find(
          (cat: CategoryData) =>
            cat.commonDesc.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cat.commonCode.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (matchingCategory) {
          setCategoryFilter(matchingCategory.commonCode);
          setStockFilter('all'); // Reset stock filter
        }
      } else {
        // Reset both filters when search is cleared
        setCategoryFilter('all');
        setStockFilter('all');
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm, apiCategories]);

  const medicines = medicineResponse?.content || [];
  const totalElements = medicineResponse?.totalElements || 0;
  const totalPages = medicineResponse?.totalPages || 0;
  const isLastPage = medicineResponse?.last || false;

  // Client-side filtering for category and stock (since API doesn't support these filters)
  const filteredMedicines = medicines.filter((medicine) => {
    // For category filtering, we need to match against both category codes and descriptions
    const matchesCategory =
      categoryFilter === 'all' ||
      medicine.category === categoryFilter || // Direct match with category code
      // Find category by commonCode and check if medicine.category matches commonDesc
      apiCategories.some(
        (cat: CategoryData) =>
          cat.commonCode === categoryFilter && cat.commonDesc === medicine.category
      ) ||
      // Find category by commonDesc and check if medicine.category matches commonCode
      apiCategories.some(
        (cat: CategoryData) =>
          cat.commonDesc === categoryFilter && cat.commonCode === medicine.category
      );

    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'low' && medicine.totalQuantity > 0 && medicine.totalQuantity <= 10) ||
      (stockFilter === 'available' && medicine.totalQuantity > 10) ||
      (stockFilter === 'out-of-stock' && medicine.totalQuantity === 0);

    return matchesCategory && matchesStock;
  });

  // Get unique categories from current medicines for the stats
  const uniqueMedicineCategoriesCount = Array.from(
    new Set(medicines.map((m) => m.category))
  ).length;

  const getStockStatus = (medicine: MedicineData) => {
    if (medicine.totalQuantity === 0)
      return { status: 'out-of-stock', color: 'bg-red-100 text-red-800' };
    if (medicine.totalQuantity <= 10)
      return { status: 'low-stock', color: 'bg-yellow-100 text-yellow-800' };
    return { status: 'in-stock', color: 'bg-green-100 text-green-800' };
  };

  const handleMedicineCreated = () => {
    setShowMedicineForm(false);
    setEditingMedicineId(null);
  };

  const handleEditMedicine = (medicineId: string) => {
    setEditingMedicineId(medicineId);
    setShowMedicineForm(true);
  };

  const handleCloseMedicineForm = () => {
    setShowMedicineForm(false);
    setEditingMedicineId(null);
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-gray-500">Loading medicines...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-red-500">Error loading medicines. Please try again.</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medicine Inventory</h1>
          <p className="text-gray-600">Manage hospital medicine stock and inventory</p>
        </div>
        <button
          onClick={() => setShowMedicineForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Medicine</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Medicines</p>
              <p className="text-2xl font-bold text-gray-900">{totalElements}</p>
            </div>
            <Pill className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Categories</p>
              <p className="text-2xl font-bold text-green-600">{uniqueMedicineCategoriesCount}</p>
            </div>
            <Package className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
              <p className="text-2xl font-bold text-yellow-600">
                {medicines.filter((m) => m.totalQuantity <= 10 && m.totalQuantity > 0).length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Out of Stock</p>
              <p className="text-2xl font-bold text-red-600">
                {medicines.filter((m) => m.totalQuantity === 0).length}
              </p>
            </div>
            <Package className="w-8 h-8 text-red-600" />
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
              placeholder="Search medicines by name, generic name, manufacturer, category, or stock status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                disabled={categoriesLoading}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="all">
                  {categoriesLoading ? 'Loading categories...' : 'All Categories'}
                </option>
                {apiCategories.map((category: CategoryData) => (
                  <option key={category.id} value={category.commonCode}>
                    {category.commonDesc}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <Package className="w-5 h-5 text-gray-400" />
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Stock</option>
                <option value="available">Available</option>
                <option value="low">Low Stock</option>
                <option value="out-of-stock">Out of Stock</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Medicines Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Medicine
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Batches
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price Range
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMedicines.map((medicine) => {
                const stockStatus = getStockStatus(medicine);
                const activeBatches = medicine.activeBatches || [];
                const priceRange =
                  activeBatches.length > 0
                    ? activeBatches.length === 1
                      ? `₹${activeBatches[0].sellPrice}`
                      : `₹${Math.min(...activeBatches.map((b) => b.sellPrice))} - ₹${Math.max(...activeBatches.map((b) => b.sellPrice))}`
                    : 'N/A';

                return (
                  <tr key={medicine.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Pill className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{medicine.name}</div>
                          <div className="text-sm text-gray-500">{medicine.genericName}</div>
                          <div className="text-xs text-gray-400">{medicine.manufacturer}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        {medicine.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">
                          {medicine.totalQuantity} units
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stockStatus.color}`}
                        >
                          {stockStatus.status.replace('-', ' ')}
                        </span>
                        {medicine.totalQuantity <= 10 && medicine.totalQuantity > 0 && (
                          <AlertTriangle className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div className="font-medium">
                          {activeBatches.length} batch{activeBatches.length !== 1 ? 'es' : ''}
                        </div>
                        {activeBatches.length > 0 && (
                          <div className="text-xs text-gray-500 space-y-1 mt-1">
                            {activeBatches.slice(0, 2).map((batch) => (
                              <div
                                key={batch.batchId}
                                className="flex items-center justify-between"
                              >
                                <span className="truncate">{batch.batchNumber}</span>
                                <span className="ml-2">{batch.remainingQuantity} units</span>
                              </div>
                            ))}
                            {activeBatches.length > 2 && (
                              <div className="text-xs text-gray-400">
                                +{activeBatches.length - 2} more
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{priceRange}</div>
                      {activeBatches.some((b) => b.expired) && (
                        <div className="text-xs text-red-500 mt-1">Some batches expired</div>
                      )}
                      {activeBatches.some((b) => b.lowStock) && (
                        <div className="text-xs text-yellow-500 mt-1">Low stock alert</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          className="text-blue-600 hover:text-blue-900 p-1 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          className="text-green-600 hover:text-green-900 p-1 rounded transition-colors"
                          title="Edit Medicine"
                          onClick={() => handleEditMedicine(medicine.id)}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="text-red-600 hover:text-red-900 p-1 rounded transition-colors"
                          title="Delete Medicine"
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

        {/* Empty State */}
        {filteredMedicines.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <Pill className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-500 mb-2">No medicines found matching your criteria.</div>
            <div className="text-sm text-gray-400">Try adjusting your search terms or filters.</div>
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {(categoryFilter !== 'all' || stockFilter !== 'all'
        ? filteredMedicines.length > pageSize
        : totalPages > 1) && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Show:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(0);
                  }}
                  className="border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
                <span className="text-sm text-gray-600">per page</span>
              </div>
              <div className="text-sm text-gray-600">
                {categoryFilter !== 'all' || stockFilter !== 'all'
                  ? `Showing ${Math.min(filteredMedicines.length, pageSize)} of ${filteredMedicines.length} filtered medicines`
                  : `Showing ${currentPage * pageSize + 1} to ${Math.min((currentPage + 1) * pageSize, totalElements)} of ${totalElements} medicines`}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(0)}
                disabled={currentPage === 0}
                className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                First
              </button>
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 0}
                className="flex items-center px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </button>

              {/* Page Numbers */}
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i;
                  } else if (currentPage < 3) {
                    pageNum = i;
                  } else if (currentPage > totalPages - 4) {
                    pageNum = totalPages - 5 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-1 text-sm border rounded ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum + 1}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={isLastPage}
                className="flex items-center px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages - 1)}
                disabled={isLastPage}
                className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Last
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Medicine Form */}
      {showMedicineForm && (
        <MedicineFormWrapper
          medicineId={editingMedicineId}
          onSave={handleMedicineCreated}
          onCancel={handleCloseMedicineForm}
        />
      )}
    </div>
  );
}
