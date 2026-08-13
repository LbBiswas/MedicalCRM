import type {
  LAB_ORDER_ITEM_STATUS,
  LAB_ORDER_STATUS,
  LAB_PRIORITY,
  LAB_TEST_CATEGORY,
  LABORATORY_SORT_DIRECTIONS,
  LABORATORY_SORT_FIELDS,
} from '../constants';

export type LabTestCategory = (typeof LAB_TEST_CATEGORY)[keyof typeof LAB_TEST_CATEGORY];
export type LabOrderStatus = (typeof LAB_ORDER_STATUS)[keyof typeof LAB_ORDER_STATUS];
export type LabOrderItemStatus = (typeof LAB_ORDER_ITEM_STATUS)[keyof typeof LAB_ORDER_ITEM_STATUS];
export type LabPriority = (typeof LAB_PRIORITY)[keyof typeof LAB_PRIORITY];
export type LaboratorySortField =
  (typeof LABORATORY_SORT_FIELDS)[keyof typeof LABORATORY_SORT_FIELDS];
export type LaboratorySortDirection =
  (typeof LABORATORY_SORT_DIRECTIONS)[keyof typeof LABORATORY_SORT_DIRECTIONS];
