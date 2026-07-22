import type {
  CancelLabOrderDto,
  CreateLabOrderDto,
  CreateLabTestDto,
  EnterLabResultDto,
  PatientLabHistoryQueryDto,
  SearchLabOrdersDto,
  SearchLabTestsDto,
  UpdateLabOrderItemStatusDto,
  UpdateLabOrderStatusDto,
  UpdateLabResultDto,
  UpdateLabTestDto,
  VerifyLabResultDto,
} from './api';

export type LabTestFormValues = CreateLabTestDto;
export type UpdateLabTestFormValues = UpdateLabTestDto;
export type LabTestSearchFormValues = SearchLabTestsDto;
export type LabOrderFormValues = CreateLabOrderDto;
export type LabOrderSearchFormValues = SearchLabOrdersDto;
export type LabOrderStatusFormValues = UpdateLabOrderStatusDto;
export type LabOrderCancelFormValues = CancelLabOrderDto;
export type LabOrderItemStatusFormValues = UpdateLabOrderItemStatusDto;
export type LabResultEntryFormValues = EnterLabResultDto;
export type LabResultUpdateFormValues = UpdateLabResultDto;
export type LabResultVerificationFormValues = VerifyLabResultDto;
export type PatientLabHistoryFilterFormValues = PatientLabHistoryQueryDto;
