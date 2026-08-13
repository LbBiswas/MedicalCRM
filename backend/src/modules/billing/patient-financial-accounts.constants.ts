import { PfaStatus } from "@prisma/client";

export const PFA_NUMBER_PREFIX = "PFA";

export const PFA_STATUS = {
  ACTIVE: PfaStatus.ACTIVE,
  ON_HOLD: PfaStatus.ON_HOLD,
  CLOSED: PfaStatus.CLOSED
} as const;

export const PFA_STATUS_TRANSITIONS = {
  [PFA_STATUS.ACTIVE]: [PFA_STATUS.ON_HOLD, PFA_STATUS.CLOSED],
  [PFA_STATUS.ON_HOLD]: [PFA_STATUS.ACTIVE, PFA_STATUS.CLOSED],
  [PFA_STATUS.CLOSED]: []
} as const;
