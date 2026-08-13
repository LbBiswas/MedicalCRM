import { useEffect, useId, useMemo, useState } from 'react';
import { Loader2, Stethoscope, X } from 'lucide-react';
import { getDoctors } from '../../services/api';
import type { DoctorDto } from '../../types/api';
import { useDebouncedValue } from './useDebouncedValue';

interface DoctorSelectorProps {
  value: DoctorDto | null;
  onSelect: (doctor: DoctorDto | null) => void;
  hospitalId: string;
  disabled?: boolean;
  placeholder?: string;
  required?: boolean;
}

const MIN_SEARCH_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 300;
const MAX_RESULTS = 10;

const doctorDisplayName = (doctor: DoctorDto): string =>
  doctor.fullName || `${doctor.firstName} ${doctor.lastName}`.trim();

const doctorSpecializationLabel = (doctor: DoctorDto): string =>
  doctor.specializations[0]?.speciality ?? 'General';

const errorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return 'Failed to search doctors';
};

export default function DoctorSelector({
  value,
  onSelect,
  hospitalId,
  disabled = false,
  placeholder = 'Search for doctor...',
  required = false,
}: DoctorSelectorProps) {
  const inputId = useId();
  const listboxId = useId();
  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState<DoctorDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hasSearched, setHasSearched] = useState(false);
  const debouncedSearchText = useDebouncedValue(searchText, SEARCH_DEBOUNCE_MS);

  const selectedLabel = value ? doctorDisplayName(value) : '';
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

    getDoctors({
      page: 0,
      size: MAX_RESULTS,
      search: query,
      hospitalId,
    })
      .then((response) => {
        if (!isCurrent) return;
        setResults(response.content);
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

  const selectDoctor = (doctor: DoctorDto) => {
    onSelect(doctor);
    setSearchText('');
    setResults([]);
    setIsOpen(false);
    setActiveIndex(-1);
    setHasSearched(false);
    setError(null);
  };

  const clearDoctor = () => {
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
      selectDoctor(results[activeIndex]);
    }
  };

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
        Doctor {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <div className="flex items-center space-x-2">
          <Stethoscope className="h-4 w-4 text-gray-400" />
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
              aria-label="Searching doctors"
            />
          )}
          {value && !disabled && (
            <button
              type="button"
              onClick={clearDoctor}
              className="text-red-500 hover:text-red-700"
              aria-label="Clear selected doctor"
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
            {results.map((doctor, index) => {
              const optionId = `${listboxId}-option-${doctor.id}`;
              const isActive = index === activeIndex;
              const department = doctor.departmentDTO?.name;

              return (
                <button
                  id={optionId}
                  key={doctor.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectDoctor(doctor)}
                  className={`w-full border-b border-gray-100 px-4 py-3 text-left last:border-b-0 hover:bg-gray-50 ${
                    isActive ? 'bg-blue-50' : ''
                  }`}
                >
                  <p className="font-medium text-gray-900">{doctorDisplayName(doctor)}</p>
                  {department && <p className="text-sm text-gray-600">Department: {department}</p>}
                  <p className="text-sm text-gray-500">
                    Specialization: {doctorSpecializationLabel(doctor)}
                  </p>
                  <p className="text-sm text-gray-500">{doctor.phone}</p>
                </button>
              );
            })}
            {showNoResults && (
              <div className="px-4 py-3 text-sm text-gray-500">No doctors found.</div>
            )}
            {error && <div className="px-4 py-3 text-sm text-red-600">{error}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
