
import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { X, Save, User, FileText, Plus, Trash2 } from 'lucide-react';
import { Patient } from '../../types';
import { generatePatientId, validateDocument } from '../../utils/taxCalculations';
import { createPatient, updatePatient, getMasters } from '../../services/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface PatientFormProps {
  patient?: Patient;
  onSave: (patient: Partial<Patient>) => void;
  onCancel: () => void;
}

export default function PatientForm({ patient, onSave, onCancel }: PatientFormProps) {
  let allergiesString = '';
  if (Array.isArray(patient?.allergies)) {
    allergiesString = patient.allergies.join(', ');
  } else if (typeof patient?.allergies === 'string') {
    allergiesString = patient.allergies;
  }
  const defaultValues = {
    patientId: patient?.patientId || generatePatientId(),
    firstName: patient?.firstName || '',
    lastName: patient?.lastName || '',
    email: patient?.email || '',
    phone: patient?.phone || '',
    dateOfBirth: patient?.dateOfBirth || '',
    gender: patient?.gender || 'male',
    genderCode: '',
    address: patient?.address || '',
    emergencyContact: patient?.emergencyContact || '',
    emergencyPhone: patient?.emergencyPhone || '',
    bloodType: patient?.bloodType || '',
    allergies: allergiesString,
    medicalHistory: patient?.medicalHistory || '',
  };

  const { control, handleSubmit, setValue, getValues, watch, formState: { errors } } = useForm({ defaultValues });

 
  useEffect(() => {
    if (patient) {
      setValue('patientId', patient.patientId || '');
      setValue('firstName', patient.firstName || '');
      setValue('lastName', patient.lastName || '');
      setValue('email', patient.email || '');
      setValue('phone', patient.phone || '');
      setValue('dateOfBirth', patient.dateOfBirth || '');
      setValue('address', patient.address || '');
      setValue('emergencyContact', patient.emergencyContact || '');
      setValue('emergencyPhone', patient.emergencyPhone || '');
      setValue('allergies', Array.isArray(patient.allergies) ? patient.allergies.join(', ') : (patient.allergies || ''));
      setValue('medicalHistory', patient.medicalHistory || '');

      if (typeof patient.genderCode === 'object' && patient.genderCode.id) {
        setValue('genderCode', patient.genderCode.id);
      } else if (typeof patient.genderCode === 'string') {
        setValue('genderCode', patient.genderCode);
      }

      if (typeof patient.bloodTypeCode === 'object' && patient.bloodTypeCode.commonDesc) {
        setValue('bloodType', patient.bloodTypeCode.commonDesc);
      } else if (typeof patient.bloodType === 'string') {
        setValue('bloodType', patient.bloodType);
      }
    }
  }, [patient, setValue]);
  const [genderOptions, setGenderOptions] = useState<any[]>([]);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<any[]>([]);
  const [bloodTypeOptions, setBloodTypeOptions] = useState<any[]>([]);

  const [documents, setDocuments] = useState(
    patient?.documents && Array.isArray(patient.documents) && patient.documents.length > 0
      ? patient.documents.map((d: any, i: number) => ({
        id: d.id || String(i + 1),
        type: d.type || '',
        number: d.number || d.documentNumber || '',
        isVerified: d.isVerified ?? d.verified ?? false,
      }))
      : [{ id: '1', type: '', number: '', isVerified: false }]
  );

  useEffect(() => {
    if (patient?.documents && Array.isArray(patient.documents) && patient.documents.length > 0) {
      setDocuments(
        patient.documents.map((d: any, i: number) => ({
          id: d.id || String(i + 1),
          type: d.type || d.documentTypeCode?.commonDesc?.trim() || '',
          number: d.number || d.documentNumber || '',
          isVerified: d.isVerified ?? d.verified ?? false,
        }))
      );
    }
  }, [patient]);



  useEffect(() => {
    getMasters('GENDER')
      .then((res) => {
        setGenderOptions(res || []);
        const genderCode = getValues('genderCode');
        if (!genderCode && res && res.length > 0) {
          if (patient?.gender) {
            const found = res.find((g: any) => g.commonDesc?.toLowerCase().trim() === patient.gender.toLowerCase().trim());
            setValue('genderCode', found ? found.id : res[0].id);
          } else {
            setValue('genderCode', res[0].id);
          }
        }
      })
      .catch((err) => {
        console.error('getMasters error:', err);
        alert('Failed to fetch gender options. Check network and API.');
      });

    getMasters('DOCUMENT_TYPE')
      .then((res) => {
        setDocumentTypeOptions(res || []);
      })
      .catch((err) => {
        console.error('getMasters DOCUMENT_TYPE error:', err);
        alert('Failed to fetch document type options.');
      });

    getMasters('BLOOD_TYPE')
      .then((res) => {
        setBloodTypeOptions(res || []);
      })
      .catch((err) => {
        console.error('getMasters BLOOD_TYPE error:', err);
        alert('Failed to fetch blood type options.');
      });


  }, []);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (payload: any) => {
      if (patient && patient.id) {
        return updatePatient(patient.id, payload);
      }
      return createPatient(payload);
    },
    onSuccess: (res) => {
   
      const apiMessage = res?.message || res?.data?.message;
      const successMessage = apiMessage || (patient ? 'Patient updated successfully!' : 'Patient created successfully!');
      toast.success(successMessage);

      queryClient.invalidateQueries({ queryKey: ['patients'] });

      setTimeout(() => {
        onSave({});
      }, 1500);
    },
    onError: (error: any) => {
      const errorMsg = error?.response?.data?.message || error?.message || (patient ? 'Failed to update patient.' : 'Failed to create patient.');
      toast.error(errorMsg);
    },
  });

  const [documentErrors, setDocumentErrors] = useState<{ [key: string]: string }>({});

  const onSubmit = (formData: any) => {
 
    const validDocuments = documents.filter(doc => doc.number.trim() !== '');
    let docErrs: { [key: string]: string } = {};
    if (validDocuments.length === 0) {
      toast.error('Please provide at least one valid document');
      setDocumentErrors({ general: 'At least one valid document is required.' });
      return;
    }
 
    documents.forEach((doc) => {
      if (doc.number.trim() !== '') {
        const typeMap: Record<string, string> = {
          AADHAAR: 'aadhar',
          PAN: 'pan',
          VOTER: 'voter',
          RATION: 'ration',
          'DRIVING LICENSE': 'driving_license',
          PASSPORT: 'passport',
        };
        const docType = typeof doc.type === 'string' ? doc.type : '';
        const normalizedType = typeMap[docType.toUpperCase()] || docType.toLowerCase();
        if (!validateDocument(normalizedType, doc.number)) {
          docErrs[doc.id] = 'Invalid document format';
        }
      } else {
        docErrs[doc.id] = 'Document number is required';
      }
    });
    setDocumentErrors(docErrs);
    if (Object.keys(docErrs).length > 0) {
      toast.error('Please fix document errors before submitting.');
      return;
    }

    const genderCodeId = typeof formData.genderCode === 'string' ? parseInt(formData.genderCode) : formData.genderCode;
    const selectedGender = genderOptions.find(g => g.id === genderCodeId);
    const selectedBloodType = bloodTypeOptions.find(b => b.commonDesc === formData.bloodType);

    const hospitalId = sessionStorage.getItem('selectedHospitalId') || localStorage.getItem('selectedHospitalId') || '';

    const patientPayload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      dateOfBirth: formData.dateOfBirth,
      genderCode: selectedGender ? selectedGender.commonCode : '',
      address: formData.address,
      emergencyContact: formData.emergencyContact,
      emergencyPhone: formData.emergencyPhone,
      bloodTypeCode: selectedBloodType ? selectedBloodType.commonCode : '',
      allergies: formData.allergies,
      medicalHistory: formData.medicalHistory,
      hospitalId: hospitalId,
    };

    const patientDocumentPayload = validDocuments.map(doc => {
      const selectedDocType = documentTypeOptions.find(d => d.commonDesc === doc.type);
      return {
        documentTypeCode: selectedDocType ? selectedDocType.commonCode : '',
        documentNumber: doc.number,
        hospitalId: hospitalId,
      };
    });

    const payload = {
      patientPayload,
      patientDocumentPayload,
    };

    mutation.mutate(payload);
  };


  const handleDocumentChange = (index: number, field: string, value: string) => {
    const updatedDocuments = [...documents];
    updatedDocuments[index] = { ...updatedDocuments[index], [field]: value };
    setDocuments(updatedDocuments);
  };

  const addDocument = () => {
    setDocuments([...documents, {
      id: String(Date.now()),
      type: 'aadhar',
      number: '',
      isVerified: false
    }]);
  };

  const removeDocument = (index: number) => {
    if (documents.length > 1) {
      setDocuments(documents.filter((_, i) => i !== index));
    }
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnFocusLoss draggable pauseOnHover />
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {patient ? 'Edit Patient' : 'Add New Patient'}
                </h2>
                <p className="text-sm text-gray-500">
                  {patient ? 'Update patient information' : 'Enter patient details'}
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
            {/* Patient ID Display */}
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-900">Patient ID</p>
                  <p className="text-lg font-bold text-blue-700">{watch('patientId')}</p>
                </div>
              </div>
            </div>

            {/* Personal Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    First Name *
                  </label>
                  <Controller
                    name="firstName"
                    control={control}
                    rules={{ required: 'First name is required' }}
                    render={({ field }) => (
                      <input
                        type="text"
                        {...field}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Last Name *
                  </label>
                  <Controller
                    name="lastName"
                    control={control}
                    rules={{ required: 'Last name is required' }}
                    render={({ field }) => (
                      <input
                        type="text"
                        {...field}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <Controller
                    name="email"
                    control={control}
                    rules={{ required: 'Email is required' }}
                    render={({ field }) => (
                      <input
                        type="email"
                        {...field}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone *
                  </label>
                  <Controller
                    name="phone"
                    control={control}
                    rules={{
                      required: 'Phone is required',
                      pattern: {
                        value: /^\d{10}$/,
                        message: 'Phone must be 10 digits',
                      },
                    }}
                    render={({ field }) => (
                      <>
                        <input
                          type="text"
                          {...field}
                          required
                          className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                        />
                        {errors.phone && (
                          <p className="text-xs text-red-600 mt-1">{errors.phone.message as string}</p>
                        )}
                      </>
                    )}
                  />
                  <p className="text-xs text-gray-500 mt-1">Required for patient identification</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth *
                  </label>
                  <Controller
                    name="dateOfBirth"
                    control={control}
                    rules={{ required: 'Date of birth is required' }}
                    render={({ field }) => (
                      <input
                        type="date"
                        {...field}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gender *
                  </label>
                  <Controller
                    name="genderCode"
                    control={control}
                    rules={{ required: 'Gender is required' }}
                    render={({ field }) => (
                      <select
                        {...field}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select Gender</option>
                        {genderOptions.map(option => (
                          <option key={option.id} value={option.id}>
                            {option.commonDesc}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <Controller
                  name="address"
                  control={control}
                  render={({ field }) => (
                    <textarea
                      {...field}
                      rows={2}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
              </div>
            </div>

            {/* Document Information */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Identity Documents *</h3>
                <button
                  type="button"
                  onClick={addDocument}
                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg flex items-center space-x-1 text-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Document</span>
                </button>
              </div>
              <div className="space-y-3">
                {documents.map((document, index) => (
                  <div key={document.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Document Type
                      </label>
                      <select
                        value={(() => {
                        
                          if (document.type) {
                         
                            const found = documentTypeOptions.find(opt => opt.commonDesc === document.type);
                            if (found) return found.commonDesc;
                          
                            const foundTrim = documentTypeOptions.find(opt => opt.commonDesc.trim().toLowerCase() === document.type.trim().toLowerCase());
                            if (foundTrim) return foundTrim.commonDesc;
                          }
                          return '';
                        })()}
                        onChange={(e) => handleDocumentChange(index, 'type', e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select Document Type</option>
                        {documentTypeOptions.map(option => (
                          <option key={option.id} value={option.commonDesc}>
                            {option.commonDesc.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Document Number
                      </label>
                      <input
                        type="text"
                        value={document.number ?? ''}
                        onChange={(e) => handleDocumentChange(index, 'number', e.target.value)}
                        placeholder="Enter document number"
                        className={`w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${documentErrors[document.id] ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
                      />
                      {documentErrors[document.id] && (
                        <p className="text-xs text-red-600 mt-1">{documentErrors[document.id]}</p>
                      )}
                      {!documentErrors[document.id] && document.number && (() => {

                        let docType = typeof document.type === 'string' ? document.type.trim().toLowerCase() : '';
                        if (docType === 'aadhaar') docType = 'aadhar';
                        if (docType === 'aadhar') docType = 'aadhar';
                        const typeMap: Record<string, string> = {
                          aadhar: 'aadhar',
                          aadhaar: 'aadhar',
                          pan: 'pan',
                          voter: 'voter',
                          ration: 'ration',
                          'driving license': 'driving_license',
                          passport: 'passport',
                        };
                        const normalizedType = typeMap[docType] || docType;
                        if (validateDocument(normalizedType, document.number)) {
                          return <p className="text-xs text-green-600 mt-1">Valid document format</p>;
                        }
                        return null;
                      })()}
                    </div>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => removeDocument(index)}
                        disabled={documents.length === 1}
                        className="text-red-600 hover:text-red-900 p-2 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Remove Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                At least one valid document is required for patient registration
              </p>
            </div>

            {/* Emergency Contact */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Emergency Contact</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Name
                  </label>
                  <Controller
                    name="emergencyContact"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="text"
                        {...field}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Phone
                  </label>
                  <Controller
                    name="emergencyPhone"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="tel"
                        {...field}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Medical Information */}
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Medical Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Blood Type
                  </label>
                  <Controller
                    name="bloodType"
                    control={control}
                    render={({ field }) => (
                      <select
                        {...field}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select Blood Type</option>
                        {bloodTypeOptions.map(option => (
                          <option key={option.id} value={option.commonDesc}>
                            {option.commonDesc}
                          </option>
                        ))}
                      </select>
                    )}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Allergies (comma-separated)
                  </label>
                  <Controller
                    name="allergies"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="text"
                        {...field}
                        placeholder="e.g., Penicillin, Shellfish, Latex"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    )}
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Medical History
                </label>
                <Controller
                  name="medicalHistory"
                  control={control}
                  render={({ field }) => (
                    <textarea
                      {...field}
                      rows={3}
                      placeholder="Previous conditions, surgeries, medications..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  )}
                />
              </div>
            </div>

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
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{patient ? 'Update Patient' : 'Add Patient'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}