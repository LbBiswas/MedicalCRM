import { useState, useEffect, useRef } from 'react';
import { X, Save, Pill, Loader2, ChevronDown } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { createMedicine, updateMedicine, getTaxList, getMasters } from '../../services/api';

interface ApiError {
  response?: {
    data?: {
      message?: string;
      error?: string;
    };
  };
  message?: string;
}

interface TaxAssignment {
  id?: string;
  taxId?: string;
}

interface TaxData {
  id: string;
  taxName: string;
  taxCode: string;
  rate: number;
  description: string;
  active: boolean;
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

interface MedicineAPIPayload {
  hospitalId: string;
  medicineId?: string;
  name: string;
  description: string;
  genericName: string;
  manufacturer: string;
  category: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  purchaseDate: string;
  sellPrice: number;
  taxes: TaxData[];
}

interface MedicineFormData {
  hospitalId: string;
  name: string;
  description: string;
  genericName: string;
  manufacturer: string;
  category: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  purchaseDate: string;
  sellPrice: number;
  selectedTaxes: string[]; // Array of tax IDs
}

interface MedicineBatch {
  batchId: string;
  batchNumber: string;
  expiryDate: string;
  remainingQuantity: number;
  previousQuantity: number;
  purchaseDate: string;
  sellPrice: number;
  taxes: TaxAssignment[];
  totalTaxAmount: number;
  netAmount: number;
  expired: boolean;
  lowStock: boolean;
}

interface FetchedMedicineData {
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

interface MedicineFormProps {
  medicine?: FetchedMedicineData;
  onSave: (data?: unknown) => void;
  onCancel: () => void;
}

// Tax Dropdown Component with Checkboxes
interface TaxDropdownProps {
  taxes: TaxData[];
  selectedTaxes: string[];
  onTaxChange: (selectedTaxes: string[]) => void;
}

function TaxDropdown({ taxes, selectedTaxes, onTaxChange }: TaxDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleTaxToggle = (taxId: string) => {
    const selectedTax = taxes.find(t => getTaxIdentifier(t) === taxId);
    
    if (selectedTaxes.includes(taxId)) {
      // Remove the tax
      onTaxChange(selectedTaxes.filter(id => id !== taxId));
    } else {
      // Add the tax with conditional logic
      let newSelectedTaxes = [...selectedTaxes, taxId];
      
      if (selectedTax?.taxCode === 'IGST') {
        // If selecting IGST, remove CGST and SGST
        newSelectedTaxes = newSelectedTaxes.filter(id => {
          const tax = taxes.find(t => getTaxIdentifier(t) === id);
          return tax?.taxCode !== 'CGST' && tax?.taxCode !== 'SGST';
        });
      } else if (selectedTax?.taxCode === 'CGST' || selectedTax?.taxCode === 'SGST') {
        // If selecting CGST or SGST, remove IGST
        newSelectedTaxes = newSelectedTaxes.filter(id => {
          const tax = taxes.find(t => getTaxIdentifier(t) === id);
          return tax?.taxCode !== 'IGST';
        });
      }
      
      onTaxChange(newSelectedTaxes);
    }
  };

  // Helper function to check if a tax should be disabled
  const isTaxDisabled = (tax: TaxData) => {
    const currentlySelectedTaxCodes = selectedTaxes.map(id => {
      const selectedTax = taxes.find(t => getTaxIdentifier(t) === id);
      return selectedTax?.taxCode;
    });

    // If IGST is selected, disable CGST and SGST
    if (currentlySelectedTaxCodes.includes('IGST')) {
      return tax.taxCode === 'CGST' || tax.taxCode === 'SGST';
    }
    
    // If CGST or SGST is selected, disable IGST
    if (currentlySelectedTaxCodes.includes('CGST') || currentlySelectedTaxCodes.includes('SGST')) {
      return tax.taxCode === 'IGST';
    }
    
    return false;
  };

  // Helper function to get tax identifier - handles both id and taxCode/taxId fields
  const getTaxIdentifier = (tax: TaxData) => {
    return tax.id || tax.taxCode;
  };

  const getSelectedTaxNames = () => {
    if (selectedTaxes.length === 0) return 'Select taxes';
    if (selectedTaxes.length === 1) {
      const tax = taxes.find(t => selectedTaxes.includes(getTaxIdentifier(t)));
      return tax ? `${tax.taxName} (${tax.rate}%)` : 'Select taxes';
    }
    
    // Show selected tax codes for multiple selections
    const selectedTaxCodes = selectedTaxes.map(id => {
      const tax = taxes.find(t => getTaxIdentifier(t) === id);
      return tax ? tax.taxCode : '';
    }).filter(Boolean);
    
    return `${selectedTaxCodes.join(' + ')} (${selectedTaxes.length} taxes)`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-left bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent flex items-center justify-between"
      >
        <span className={selectedTaxes.length === 0 ? 'text-gray-500' : 'text-gray-900'}>
          {getSelectedTaxNames()}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {taxes.length > 0 ? (
            <div className="p-2">
              {taxes.map((tax: TaxData) => {
                const taxIdentifier = getTaxIdentifier(tax);
                const isSelected = selectedTaxes.includes(taxIdentifier);
                const isDisabled = isTaxDisabled(tax);
                
                return (
                  <label
                    key={tax.id || tax.taxCode}
                    className={`flex items-center space-x-3 p-2 rounded cursor-pointer ${
                      isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={isDisabled}
                      onChange={() => !isDisabled && handleTaxToggle(taxIdentifier)}
                      className={`rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 ${
                        isDisabled ? 'cursor-not-allowed' : ''
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-medium ${isDisabled ? 'text-gray-400' : 'text-gray-900'}`}>
                        {tax.taxName} ({tax.rate}%)
                        {/* {isDisabled && <span className="ml-2 text-xs text-red-500">(Disabled)</span>} */}
                      </div>
                      <div className={`text-xs ${isDisabled ? 'text-gray-400' : 'text-gray-500'}`}>
                        {tax.taxCode} - {tax.description}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          ) : (
            <div className="p-4 text-sm text-gray-500 text-center">
              No taxes available
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MedicineForm({ medicine, onSave, onCancel }: MedicineFormProps) {
  const queryClient = useQueryClient();
  const [hospitalCode, setHospitalCode] = useState<string>('');
  const [selectedTaxes, setSelectedTaxes] = useState<string[]>([]);
  
  // Debug logging for selected taxes changes
  useEffect(() => {
    console.log('Selected taxes updated:', selectedTaxes);
  }, [selectedTaxes]);

  // Fetch tax list
  const { data: taxResponse, isLoading: taxesLoading } = useQuery({
    queryKey: ['taxList'],
    queryFn: getTaxList,
  });

  const taxes = taxResponse?.data || [];
  
  // Fetch medicine categories
  const { data: categoriesResponse, isLoading: categoriesLoading } = useQuery({
    queryKey: ['medicineCategories'],
    queryFn: () => getMasters('MEDICINE_CATEGORY'),
  });

  const categories = categoriesResponse || [];
  
  // Debug logging for taxes
  useEffect(() => {
    if (taxes.length > 0) {
      console.log('Available taxes from API:', taxes);
      console.log('Tax structure example:', taxes[0]);
    }
  }, [taxes]);

  // Debug logging for categories
  useEffect(() => {
    if (categories.length > 0) {
      console.log('Available categories from API:', categories);
      console.log('Category structure example:', categories[0]);
    }
  }, [categories]);

  // Get hospital code from session storage
  useEffect(() => {
    const code = sessionStorage.getItem('hospitalCode') || 'HOSP3';
    setHospitalCode(code);
  }, []);

  // Listen for hospital change events
  useEffect(() => {
    const handleHospitalChange = (event: CustomEvent) => {
      const newHospitalCode = event.detail?.hospitalCode;
      if (newHospitalCode && newHospitalCode !== hospitalCode) {
        setHospitalCode(newHospitalCode);
        console.log('MedicineForm: Hospital changed to', newHospitalCode);
      }
    };

    window.addEventListener('hospitalChange', handleHospitalChange as EventListener);
    
    return () => {
      window.removeEventListener('hospitalChange', handleHospitalChange as EventListener);
    };
  }, [hospitalCode]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<MedicineFormData>({
    defaultValues: {
      hospitalId: hospitalCode,
      name: medicine?.name || '',
      description: medicine?.description || '',
      genericName: medicine?.genericName || '',
      manufacturer: medicine?.manufacturer || '',
      category: '', // Will be set properly in the useEffect when categories load
      batchNumber: medicine?.activeBatches?.[0]?.batchNumber || '',
      expiryDate: medicine?.activeBatches?.[0]?.expiryDate ? new Date(medicine.activeBatches[0].expiryDate).toISOString().split('T')[0] : '',
      quantity: medicine?.activeBatches?.[0]?.remainingQuantity || 0,
      purchaseDate: medicine?.activeBatches?.[0]?.purchaseDate ? new Date(medicine.activeBatches[0].purchaseDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      sellPrice: medicine?.activeBatches?.[0]?.sellPrice || 0,
      selectedTaxes: [],
    },
    mode: 'onChange'
  });

  // Update hospitalId when it changes
  useEffect(() => {
    if (hospitalCode) {
      reset((prev) => ({ ...prev, hospitalId: hospitalCode }));
    }
  }, [hospitalCode, reset]);

  // Update form values when medicine data changes (for edit mode)
  useEffect(() => {
    if (medicine) {
      console.log('Updating form with medicine data:', medicine);
      
   
      const firstBatch = medicine.activeBatches?.[0];
      

      // Extract tax IDs from the first batch's taxes - handle both id and taxId fields
      const existingTaxIds = (firstBatch?.taxes || []).map((tax: TaxAssignment) => {
        // The API returns taxId field, but our dropdown expects id field
        return tax.taxId || tax.id;
      });
      
      console.log('Existing tax IDs from API:', existingTaxIds);
      setSelectedTaxes(existingTaxIds);
      
      // Map category description to category code if needed
      const getCategoryCode = (categoryValue: string) => {
        if (!categoryValue || categories.length === 0) return categoryValue || '';
        
        // If the categoryValue is already a code (like "ANLG"), use it directly
        const categoryByCode = categories.find((cat: CategoryData) => cat.commonCode === categoryValue);
        if (categoryByCode) return categoryValue;
        
        // If the categoryValue is a description (like "Analgesic"), find the corresponding code
        const categoryByDesc = categories.find((cat: CategoryData) => cat.commonDesc === categoryValue);
        return categoryByDesc ? categoryByDesc.commonCode : categoryValue;
      };

      const formData = {
        hospitalId: hospitalCode,
        name: medicine.name || '',
        description: medicine.description || '',
        genericName: medicine.genericName || '',
        manufacturer: medicine.manufacturer || '',
        category: getCategoryCode(medicine.category || ''),
        batchNumber: firstBatch?.batchNumber || '',
        expiryDate: firstBatch?.expiryDate ? new Date(firstBatch.expiryDate).toISOString().split('T')[0] : '',
        quantity: firstBatch?.remainingQuantity || 0,
        purchaseDate: firstBatch?.purchaseDate ? new Date(firstBatch.purchaseDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        sellPrice: firstBatch?.sellPrice || 0,
        selectedTaxes: existingTaxIds,
      };
      
      reset(formData);
    }
  }, [medicine, reset, hospitalCode, categories]);

  // Create medicine mutation
  const createMedicineMutation = useMutation({
    mutationFn: (data: MedicineAPIPayload) => createMedicine(data),
    onSuccess: (response) => {
      console.log('Medicine creation response:', response);
      
      // Show success toast
      toast.success(response?.message || 'Medicine created successfully!');

      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      
      // Add a small delay before calling onSave to ensure toast is displayed
      setTimeout(() => {
        onSave(response?.data || response);
      }, 1500); // 1.5 seconds delay
    },
    onError: (error: ApiError) => {
      console.error('Error creating medicine:', error?.response?.data?.message);
      
      // Handle different error response structures
      const errorMessage = error?.response?.data?.message || 
                          error?.response?.data?.error || 
                          error?.message || 
                          'Failed to create medicine. Please try again.';
      
      toast.error(errorMessage);
    },
  });

  // Update medicine mutation
  const updateMedicineMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: MedicineAPIPayload }) => updateMedicine(id, data),
    onSuccess: (response) => {
      console.log('Medicine update response:', response);
      
      // Show success toast
      toast.success(response?.message || 'Medicine updated successfully!');

      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ['medicines'] });
      queryClient.invalidateQueries({ queryKey: ['medicine', medicine?.id] });
      
      // Add a small delay before calling onSave to ensure toast is displayed
      setTimeout(() => {
        onSave(response?.data || response);
      }, 1500); // 1.5 seconds delay
    },
    onError: (error: ApiError) => {
      console.error('Error updating medicine:', error?.response?.data?.message);
      
      // Handle different error response structures
      const errorMessage = error?.response?.data?.message || 
                          error?.response?.data?.error || 
                          error?.message || 
                          'Failed to update medicine. Please try again.';
      
      toast.error(errorMessage);
    },
  });

  const onSubmit = (data: MedicineFormData) => {
    if (!hospitalCode) {
      toast.error('No hospital selected. Please select a hospital first.');
      return;
    }
    
    // Map selected tax IDs to full tax objects
    // Handle the case where selectedTaxes might contain either id or taxCode values
    const selectedTaxObjects = selectedTaxes.map(taxId => {
      const tax = taxes.find((t: TaxData) => t.id === taxId || t.taxCode === taxId);
      return tax;
    }).filter(Boolean);
    
    // Exclude selectedTaxes from form data as we handle it separately
    const { selectedTaxes: selectedTaxIds, ...formData } = data;
    void selectedTaxIds;
    
    const payload: MedicineAPIPayload = {
      ...formData,
      hospitalId: hospitalCode,
      // Include medicineId if editing existing medicine
      ...(medicine?.id && { medicineId: medicine.id }),
      // Convert date strings to ISO format for API
      expiryDate: new Date(data.expiryDate).toISOString(),
      purchaseDate: new Date(data.purchaseDate).toISOString(),
      // Include taxes array
      taxes: selectedTaxObjects,
    };
    
    console.log('Submitting medicine data:', payload);
    
    // Determine if we're creating or updating
    if (medicine?.id) {
      // Update existing medicine
      updateMedicineMutation.mutate({ id: medicine.id, data: payload });
    } else {
      // Create new medicine
      createMedicineMutation.mutate(payload);
    }
  };



  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Pill className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {medicine ? 'Edit Medicine' : 'Add New Medicine'}
              </h2>
              <p className="text-sm text-gray-500">
                {medicine ? 'Update medicine information' : 'Enter medicine details'}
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

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Medicine Name *
                </label>
                <input
                  type="text"
                  {...register('name', { 
                    required: 'Medicine name is required',
                    minLength: { value: 2, message: 'Medicine name must be at least 2 characters' }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Generic Name *
                </label>
                <input
                  type="text"
                  {...register('genericName', { 
                    required: 'Generic name is required',
                    minLength: { value: 2, message: 'Generic name must be at least 2 characters' }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.genericName && (
                  <p className="text-red-500 text-xs mt-1">{errors.genericName.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Manufacturer *
                </label>
                <input
                  type="text"
                  {...register('manufacturer', { 
                    required: 'Manufacturer is required',
                    minLength: { value: 2, message: 'Manufacturer must be at least 2 characters' }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.manufacturer && (
                  <p className="text-red-500 text-xs mt-1">{errors.manufacturer.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                </label>
                <select
                  {...register('category', { required: 'Category is required' })}
                  disabled={categoriesLoading}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {categoriesLoading ? 'Loading categories...' : 'Select Category'}
                  </option>
                  {categories.map((category: CategoryData) => (
                    <option key={category.id} value={category.commonCode}>
                      {category.commonDesc}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Pricing and Stock */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Pricing & Stock</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sell Price (₹) *
                </label>
                <input
                  type="number"
                  {...register('sellPrice', { 
                    required: 'Sell price is required',
                    min: { value: 0, message: 'Price cannot be negative' }
                  })}
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.sellPrice && (
                  <p className="text-red-500 text-xs mt-1">{errors.sellPrice.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity *
                </label>
                <input
                  type="number"
                  {...register('quantity', { 
                    required: 'Quantity is required',
                    min: { value: 0, message: 'Quantity cannot be negative' }
                  })}
                  min="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.quantity && (
                  <p className="text-red-500 text-xs mt-1">{errors.quantity.message}</p>
                )}
              </div>
            </div>
            
            {/* Tax Selection */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Applicable Taxes
              </label>
              {taxesLoading ? (
                <div className="text-sm text-gray-500 border border-gray-300 rounded-lg px-3 py-2">Loading taxes...</div>
              ) : (
                <TaxDropdown 
                  taxes={taxes}
                  selectedTaxes={selectedTaxes}
                  onTaxChange={setSelectedTaxes}
                />
              )}
              {selectedTaxes.length > 0 && (
                <div className="mt-2 text-xs text-gray-600">
                  Selected taxes: {selectedTaxes.length} 
                  <span className="ml-2 text-gray-500">
                    ({selectedTaxes.map(taxId => {
                      const tax = taxes.find((t: TaxData) => t.id === taxId || t.taxCode === taxId);
                      return tax ? `${tax.taxName} (${tax.rate}%)` : taxId;
                    }).join(', ')})
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Purchase Date *
                </label>
                <input
                  type="date"
                  {...register('purchaseDate', { required: 'Purchase date is required' })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.purchaseDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.purchaseDate.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date *
                </label>
                <input
                  type="date"
                  {...register('expiryDate', { required: 'Expiry date is required' })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.expiryDate && (
                  <p className="text-red-500 text-xs mt-1">{errors.expiryDate.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Batch Number *
                </label>
                <input
                  type="text"
                  {...register('batchNumber', { 
                    required: 'Batch number is required',
                    minLength: { value: 2, message: 'Batch number must be at least 2 characters' }
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {errors.batchNumber && (
                  <p className="text-red-500 text-xs mt-1">{errors.batchNumber.message}</p>
                )}
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                {...register('description')}
                rows={3}
                placeholder="Medicine description and usage instructions"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              disabled={createMedicineMutation.isPending || updateMedicineMutation.isPending}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              // disabled={(createMedicineMutation.isPending || updateMedicineMutation.isPending) || !isValid}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
            >
              {(createMedicineMutation.isPending || updateMedicineMutation.isPending) ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>
                {(createMedicineMutation.isPending || updateMedicineMutation.isPending)
                  ? (medicine ? 'Updating...' : 'Creating...') 
                  : (medicine ? 'Update Medicine' : 'Add Medicine')
                }
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
