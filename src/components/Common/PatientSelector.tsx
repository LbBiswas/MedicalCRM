import { useEffect, useId, useMemo, useState } from 'react';
import { Loader2, User, X } from 'lucide-react';
import { getPatients } from '../../services/api';
import type { PatientDto } from '../../types/api';
import { useDebouncedValue } from './useDebouncedValue';

interface PatientSelectorProps {
  value: PatientDto | null;
  onSelect: (patient: PatientDto | null) => void;
  hospitalId: string;
  disabled?: boolean;
  placeholder?: string;
  required?: boolean;
}

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 300;
const MAX_RESULTS = 10;

const patientDisplayName = (patient: PatientDto): string =>
  `${patient.firstName} ${patient.lastName}`.trim();

const patientGenderLabel = (patient: PatientDto): string => {
  if (typeof patient.genderCode === 'string') return patient.genderCode;
  return patient.genderCode.commonDesc;
};

const errorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return 'Failed to search patients';
};

export default function PatientSelector({
  value,
  onSelect,
  hospitalId,
  disabled = false,
  placeholder = 'Search for patient...',
  required = false,
}: PatientSelectorProps) {
  const inputId = useId();
  const listboxId = useId();
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState<PatientDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hasSearched, setHasSearched] = useState(false);
  const debouncedSearchText = useDebouncedValue(searchText, SEARCH_DEBOUNCE_MS);

  const selectedLabel = value ? patientDisplayName(value) : '';
  const inputValue = value ? selectedLabel : searchText;
  const showNoResults =
    isOpen &&
    hasSearched &&
    !isLoading &&
    !error &&
    debouncedSearchText.trim().length >= MIN_SEARCH_LENGTH &&
    results.length === 0;

  const activeDescendant = useMemo(() => {
    if (activeIndex < 0 || activeIndex >= results.length) return undefined;
    return `${listboxId}-option-${results[activeIndex].id}`;
  }, [activeIndex, listboxId, results]);

  useEffect(() => {
    const query = debouncedSearchText.trim();
    let isCurrent = true;

    if (value || disabled || !hospitalId || query.length < MIN_SEARCH_LENGTH) {
      setResults([]);
      setIsLoading(false);
      setError(null);
      setHasSearched(false);
      setActiveIndex(-1);
      return () => {
        isCurrent = false;
      };
    }

    setIsLoading(true);
    setError(null);

    getPatients({
      page: 0,
      size: MAX_RESULTS,
      search: query,
      hospitalId,
      sort: ['firstName,asc'],
    })
      .then((response) => {
        if (!isCurrent) return;
        setResults(response.content.map((item) => item.patientDTO));
        setHasSearched(true);
        setActiveIndex(-1);
        setIsOpen(true);
      })
      .catch((searchError: unknown) => {
        if (!isCurrent) return;
        setResults([]);
        setError(errorMessage(searchError));
        setHasSearched(true);
        setActiveIndex(-1);
        setIsOpen(true);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [debouncedSearchText, disabled, hospitalId, value]);

  const selectPatient = (patient: PatientDto) => {
    onSelect(patient);
    setSearchText('');
    setResults([]);
    setIsOpen(false);
    setActiveIndex(-1);
    setHasSearched(false);
    setError(null);
  };

  const clearPatient = () => {
    onSelect(null);
    setSearchText('');
    setResults([]);
    setIsOpen(false);
    setActiveIndex(-1);
    setHasSearched(false);
    setError(null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!isOpen || results.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % results.length);
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) => (current <= 0 ? results.length - 1 : current - 1));
    }

    if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      selectPatient(results[activeIndex]);
    }
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
        Patient {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <div className="flex items-center space-x-2">
          <User className="h-4 w-4 text-gray-400" />
          <input
            id={inputId}
            type="text"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-activedescendant={activeDescendant}
            aria-required={required}
            placeholder={value ? selectedLabel : placeholder}
            value={inputValue}
            disabled={disabled}
            onChange={(event) => {
              if (value) onSelect(null);
              setSearchText(event.target.value);
              setIsOpen(true);
            }}
            onFocus={() => {
              if (results.length > 0 || error || showNoResults) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            className={`flex-1 rounded-lg border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-blue-500 ${
              disabled ? 'cursor-not-allowed bg-gray-100' : ''
            }`}
          />
          {isLoading && (
            <Loader2
              className="h-4 w-4 animate-spin text-blue-500"
              aria-label="Searching patients"
            />
          )}
          {value && !disabled && (
            <button
              type="button"
              onClick={clearPatient}
              className="text-red-500 hover:text-red-700"
              aria-label="Clear selected patient"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {isOpen && (results.length > 0 || error || showNoResults) && (
          <div
            id={listboxId}
            role="listbox"
            className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-300 bg-white shadow-lg"
          >
            {results.map((patient, index) => {
              const optionId = `${listboxId}-option-${patient.id}`;
              const isActive = index === activeIndex;

              return (
                <button
                  id={optionId}
                  key={patient.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectPatient(patient)}
                  className={`w-full border-b border-gray-100 px-4 py-3 text-left last:border-b-0 hover:bg-gray-50 ${
                    isActive ? 'bg-blue-50' : ''
                  }`}
                >
                  <p className="font-medium text-gray-900">{patientDisplayName(patient)}</p>
                  <p className="text-sm text-gray-600">ID: {patient.patientId}</p>
                  <p className="text-sm text-gray-500">{patient.phone}</p>
                  {patient.email && <p className="text-sm text-gray-500">{patient.email}</p>}
                  <p className="text-xs text-gray-400">{patientGenderLabel(patient)}</p>
                </button>
              );
            })}
            {showNoResults && (
              <div className="px-4 py-3 text-sm text-gray-500">No patients found.</div>
            )}
            {error && <div className="px-4 py-3 text-sm text-red-600">{error}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
