import { LAB_ORDER_ITEM_STATUS, LAB_ORDER_STATUS } from '../constants';
import type { LabOrderItemStatus, LabOrderStatus, StatusDisplayViewModel } from '../types';

const orderStatusLabels: Record<LabOrderStatus, string> = {
  [LAB_ORDER_STATUS.ORDERED]: 'Ordered',
  [LAB_ORDER_STATUS.SAMPLE_COLLECTED]: 'Sample Collected',
  [LAB_ORDER_STATUS.SAMPLE_RECEIVED]: 'Sample Received',
  [LAB_ORDER_STATUS.IN_PROGRESS]: 'In Progress',
  [LAB_ORDER_STATUS.COMPLETED]: 'Completed',
  [LAB_ORDER_STATUS.CANCELLED]: 'Cancelled',
};

const itemStatusLabels: Record<LabOrderItemStatus, string> = {
  [LAB_ORDER_ITEM_STATUS.ORDERED]: 'Ordered',
  [LAB_ORDER_ITEM_STATUS.SAMPLE_COLLECTED]: 'Sample Collected',
  [LAB_ORDER_ITEM_STATUS.SAMPLE_RECEIVED]: 'Sample Received',
  [LAB_ORDER_ITEM_STATUS.IN_PROGRESS]: 'In Progress',
  [LAB_ORDER_ITEM_STATUS.COMPLETED]: 'Completed',
  [LAB_ORDER_ITEM_STATUS.CANCELLED]: 'Cancelled',
};

export const mapLabOrderStatus = (status: LabOrderStatus): StatusDisplayViewModel => ({
  label: orderStatusLabels[status],
  variant:
    status === LAB_ORDER_STATUS.CANCELLED
      ? 'danger'
      : status === LAB_ORDER_STATUS.COMPLETED
        ? 'success'
        : 'info',
});

export const mapLabOrderItemStatus = (status: LabOrderItemStatus): StatusDisplayViewModel => ({
  label: itemStatusLabels[status],
  variant:
    status === LAB_ORDER_ITEM_STATUS.CANCELLED
      ? 'danger'
      : status === LAB_ORDER_ITEM_STATUS.COMPLETED
        ? 'success'
        : 'info',
});
