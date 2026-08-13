import { Router } from "express";
import { appointmentsRouter } from "../modules/appointments/appointments.routes";
import { authRouter } from "../modules/auth/auth.routes";
import {
  adjustmentsRouter,
  allocationsRouter,
  billingCatalogManagementRouter,
  chargeSheetsRouter,
  invoicesRouter,
  ledgersRouter,
  patientFinancialAccountsRouter,
  paymentsRouter,
  receiptsRouter,
  refundsRouter,
  billingServiceVersionsRouter
} from "../modules/billing";
import { departmentsRouter } from "../modules/departments/departments.routes";
import { doctorsRouter } from "../modules/doctors/doctors.routes";
import { hospitalsRouter } from "../modules/hospitals/hospitals.routes";
import { laboratoryRouter } from "../modules/laboratory/laboratory.routes";
import { mastersRouter } from "../modules/masters/masters.routes";
import { medicalRecordsRouter } from "../modules/medical-records/medical-records.routes";
import { patientsRouter } from "../modules/patients/patients.routes";
import { prescriptionsRouter } from "../modules/prescriptions/prescriptions.routes";
import { radiologyRouter } from "../modules/radiology";
import { rbacRouter } from "../modules/rbac/rbac.routes";
import { specializationsRouter } from "../modules/specializations/specializations.routes";
import { staffRouter } from "../modules/staff/staff.routes";
import { taxesRouter } from "../modules/taxes/taxes.routes";
import { usersRouter } from "../modules/users/users.routes";
import { healthRouter } from "./health.routes";

export const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use(authRouter);
apiRouter.use(hospitalsRouter);
apiRouter.use(rbacRouter);
apiRouter.use(usersRouter);
apiRouter.use(mastersRouter);
apiRouter.use(taxesRouter);
apiRouter.use(departmentsRouter);
apiRouter.use(specializationsRouter);
apiRouter.use(staffRouter);
apiRouter.use(doctorsRouter);
apiRouter.use(patientsRouter);
apiRouter.use(appointmentsRouter);
apiRouter.use(medicalRecordsRouter);
apiRouter.use(prescriptionsRouter);
apiRouter.use(laboratoryRouter);
apiRouter.use(radiologyRouter);
apiRouter.use(patientFinancialAccountsRouter);
apiRouter.use(chargeSheetsRouter);
apiRouter.use(billingCatalogManagementRouter);
apiRouter.use(billingServiceVersionsRouter);
apiRouter.use(invoicesRouter);
apiRouter.use(paymentsRouter);
apiRouter.use(allocationsRouter);
apiRouter.use(receiptsRouter);
apiRouter.use(refundsRouter);
apiRouter.use(ledgersRouter);
apiRouter.use(adjustmentsRouter);
