import type { PatientLabHistoryQueryDto, SearchLabOrdersDto, SearchLabTestsDto } from '../types';
import { omitEmptySearchParams } from '../utils';

export const normalizeLabTestFilters = (filters: SearchLabTestsDto): Partial<SearchLabTestsDto> =>
  omitEmptySearchParams(filters);

export const normalizeLabOrderFilters = (
  filters: SearchLabOrdersDto
): Partial<SearchLabOrdersDto> => omitEmptySearchParams(filters);

export const normalizePatientLabHistoryFilters = (
  filters: PatientLabHistoryQueryDto
): Partial<PatientLabHistoryQueryDto> => omitEmptySearchParams(filters);
