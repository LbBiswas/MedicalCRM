import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AppRoute } from '../routes/routeConstants';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { PermissionRoute } from '../routes/PermissionRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { RouteLoader } from '../components/shared/RouteLoader';
import PatientForm from '../components/Patients/PatientForm';
import AppointmentForm from '../components/Appointments/AppointmentForm';
import DoctorForm from '../components/Doctors/DoctorForm';
import { getDoctor } from '../services/api';
import LoginPage from '../components/Auth/LoginPage';
import { useAuth } from '../context/useAuth';
import { AccessDeniedPage } from '../routes/AccessDeniedPage';
import { NotFoundPage } from '../routes/NotFoundPage';
import { PublicRoute } from '../routes/PublicRoute';
import { LABORATORY_ROUTES } from '../features/laboratory/constants';
import { RADIOLOGY_PERMISSIONS, RADIOLOGY_ROUTES } from '../features/radiology/constants';
import { BILLING_PERMISSIONS, BILLING_ROUTES } from '../features/billing/constants';
import { DoctorWorkspaceRoute } from '../features/doctor-workspace';

const Dashboard = lazy(() => import('../components/Dashboard/Dashboard'));
const PatientList = lazy(() => import('../components/Patients/PatientList'));
const AppointmentPage = lazy(() => import('../components/Appointments/AppointmentPage'));
const AppointmentDetailPage = lazy(
  () => import('../components/Appointments/AppointmentDetailPage')
);
const MedicalRecordsList = lazy(() => import('../components/MedicalRecords/MedicalRecordsList'));
const PrescriptionCreatePage = lazy(
  () => import('../components/Prescriptions/PrescriptionCreatePage')
);
const PrescriptionDetailsPage = lazy(
  () => import('../components/Prescriptions/PrescriptionDetailsPage')
);
const PrescriptionList = lazy(() => import('../components/Prescriptions/PrescriptionList'));
const PrescriptionRoutePlaceholder = lazy(
  () => import('../components/Prescriptions/PrescriptionRoutePlaceholder')
);
const DepartmentList = lazy(() => import('../components/Departments/DepartmentList'));
const SpecializationList = lazy(() => import('../components/Specializations/SpecializationList'));
const MedicineList = lazy(() => import('../components/Medicine/MedicineList'));
const ICUList = lazy(() => import('../components/ICU/ICUList'));
const NonICUList = lazy(() => import('../components/NonICU/NonICUList'));
const MedicalTestList = lazy(() => import('../components/MedicalTests/MedicalTestList'));
const AboutUs = lazy(() => import('../components/AboutUs/AboutUs'));
const DoctorList = lazy(() => import('../components/Doctors/DoctorList'));
const IPDEntry = lazy(() => import('../components/IPD/IPDEntry'));
const LabTestCatalogPage = lazy(() => import('../features/laboratory/pages/LabTestCatalogPage'));
const LaboratoryDashboardPage = lazy(
  () => import('../features/laboratory/pages/LaboratoryDashboardPage')
);
const LabTestCreatePage = lazy(() => import('../features/laboratory/pages/LabTestCreatePage'));
const LabTestEditPage = lazy(() => import('../features/laboratory/pages/LabTestEditPage'));
const LabOrdersPage = lazy(() => import('../features/laboratory/pages/LabOrdersPage'));
const LabOrderCreatePage = lazy(() => import('../features/laboratory/pages/LabOrderCreatePage'));
const LabOrderDetailsPage = lazy(() => import('../features/laboratory/pages/LabOrderDetailsPage'));
const ResultEntryPage = lazy(() => import('../features/laboratory/pages/ResultEntryPage'));
const ResultVerificationPage = lazy(
  () => import('../features/laboratory/pages/ResultVerificationPage')
);
const PatientLabHistoryPage = lazy(
  () => import('../features/laboratory/pages/PatientLabHistoryPage')
);
const RadiologyOrdersPage = lazy(() => import('../features/radiology/pages/RadiologyOrdersPage'));
const RadiologyDashboardPage = lazy(
  () => import('../features/radiology/pages/RadiologyDashboardPage')
);
const RadiologyOrderCreatePage = lazy(
  () => import('../features/radiology/pages/RadiologyOrderCreatePage')
);
const RadiologyOrderDetailPage = lazy(
  () => import('../features/radiology/pages/RadiologyOrderDetailPage')
);
const PatientRadiologyHistoryPage = lazy(
  () => import('../features/radiology/pages/PatientRadiologyHistoryPage')
);
const RadiologyServiceCategoriesPage = lazy(
  () => import('../features/radiology/pages/RadiologyServiceCategoriesPage')
);
const RadiologyServicesPage = lazy(
  () => import('../features/radiology/pages/RadiologyServicesPage')
);
const RadiologyServiceFormPage = lazy(
  () => import('../features/radiology/pages/RadiologyServiceFormPage')
);
const RadiologyServiceDetailPage = lazy(
  () => import('../features/radiology/pages/RadiologyServiceDetailPage')
);
const BillingLayout = lazy(() => import('../features/billing/layouts/BillingLayout'));
const BillingHomePage = lazy(() => import('../features/billing/pages/BillingHomePage'));
const PatientFinancialWorkspacePage = lazy(
  () => import('../features/billing/pages/PatientFinancialWorkspacePage')
);
const PatientAccountsPage = lazy(() => import('../features/billing/pages/PatientAccountsPage'));
const PatientAccountDetailPage = lazy(
  () => import('../features/billing/pages/PatientAccountDetailPage')
);
const ChargeSheetsPage = lazy(() => import('../features/billing/pages/ChargeSheetsPage'));
const ChargeSheetCreatePage = lazy(() => import('../features/billing/pages/ChargeSheetCreatePage'));
const ChargeSheetDetailPage = lazy(() => import('../features/billing/pages/ChargeSheetDetailPage'));
const ChargeSheetEditPage = lazy(() => import('../features/billing/pages/ChargeSheetEditPage'));
const BillingServicesPage = lazy(() => import('../features/billing/pages/BillingServicesPage'));
const BillingServiceDetailPage = lazy(
  () => import('../features/billing/pages/BillingServiceDetailPage')
);
const InvoicesPage = lazy(() => import('../features/billing/pages/InvoicesPage'));
const InvoiceDetailPage = lazy(() => import('../features/billing/pages/InvoiceDetailPage'));
const PaymentsPage = lazy(() => import('../features/billing/pages/PaymentsPage'));
const PaymentDetailPage = lazy(() => import('../features/billing/pages/PaymentDetailPage'));
const AllocationsPage = lazy(() => import('../features/billing/pages/AllocationsPage'));
const AllocationDetailPage = lazy(() => import('../features/billing/pages/AllocationDetailPage'));
const ReceiptsPage = lazy(() => import('../features/billing/pages/ReceiptsPage'));
const ReceiptDetailPage = lazy(() => import('../features/billing/pages/ReceiptDetailPage'));
const RefundsPage = lazy(() => import('../features/billing/pages/RefundsPage'));
const RefundDetailPage = lazy(() => import('../features/billing/pages/RefundDetailPage'));
const LedgersPage = lazy(() => import('../features/billing/pages/LedgersPage'));
const LedgerDetailPage = lazy(() => import('../features/billing/pages/LedgerDetailPage'));
const FinancialAdjustmentsPlaceholderPage = lazy(
  () => import('../features/billing/pages/FinancialAdjustmentsPlaceholderPage')
);
const DoctorDashboardPage = lazy(
  () => import('../features/doctor-workspace/pages/DoctorDashboardPage')
);
const DoctorAppointmentsPage = lazy(
  () => import('../features/doctor-workspace/pages/DoctorAppointmentsPage')
);
const DoctorAppointmentDetailPage = lazy(
  () => import('../features/doctor-workspace/pages/DoctorAppointmentDetailPage')
);
const ConsultationEntryPage = lazy(
  () => import('../features/doctor-workspace/pages/ConsultationEntryPage')
);
const DoctorPatientsPage = lazy(
  () => import('../features/doctor-workspace/pages/DoctorPatientsPage')
);
const DoctorPatientDetailPage = lazy(
  () => import('../features/doctor-workspace/pages/DoctorPatientDetailPage')
);

const toRoutePath = (path: string) => path.replace(/^\//, '');

function DoctorFormWrapper({
  doctorId,
  onSave,
  onCancel,
}: {
  doctorId?: string | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const {
    data: doctorData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['doctor', doctorId],
    queryFn: () => getDoctor(doctorId ?? ''),
    enabled: Boolean(doctorId),
  });

  if (doctorId && isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
        <div className="rounded-lg bg-white p-6 text-center">Loading doctor data...</div>
      </div>
    );
  }

  if (doctorId && error) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
        <div className="rounded-lg bg-white p-6">
          <div className="text-center text-red-500">Error loading doctor data</div>
          <button onClick={onCancel} className="mt-4 rounded bg-gray-300 px-4 py-2">
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <DoctorForm doctor={doctorId ? doctorData : undefined} onSave={onSave} onCancel={onCancel} />
  );
}

export function AppRouter() {
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const { isLoading, user } = useAuth();

  useEffect(() => {
    if (user) {
      sessionStorage.setItem('userName', user.username);
      sessionStorage.setItem('userFullName', user.fullName);
      sessionStorage.setItem('userEmail', user.email);
      sessionStorage.setItem('userId', user.id);
    }
  }, [user]);

  const handleEditDoctor = (doctorId: string) => {
    setEditingDoctorId(doctorId);
    setShowDoctorForm(true);
  };

  const handleCloseDoctorForm = () => {
    setShowDoctorForm(false);
    setEditingDoctorId(null);
  };

  if (isLoading) {
    return <RouteLoader label="Loading authentication..." />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path={AppRoute.Login}
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route element={<ProtectedRoute />}>
          <Route path={AppRoute.Root} element={<DashboardLayout />}>
            <Route
              index
              element={
                <Suspense fallback={<RouteLoader />}>
                  <Dashboard />
                </Suspense>
              }
            />
            <Route
              path="dashboard"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <Dashboard />
                </Suspense>
              }
            />
            <Route
              path="patients"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <PatientList
                    onAddPatient={() => setShowPatientForm(true)}
                    onPatientSelect={() => undefined}
                  />
                </Suspense>
              }
            />
            <Route
              path="patients/:patientId/ipd-entry"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <IPDEntry />
                </Suspense>
              }
            />
            <Route path="doctor" element={<DoctorWorkspaceRoute />}>
              <Route
                index
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <DoctorDashboardPage />
                  </Suspense>
                }
              />
              <Route
                path="appointments"
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <DoctorAppointmentsPage />
                  </Suspense>
                }
              />
              <Route
                path="appointments/:appointmentNumber"
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <DoctorAppointmentDetailPage />
                  </Suspense>
                }
              />
              <Route
                path="appointments/:appointmentNumber/consultation"
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <ConsultationEntryPage />
                  </Suspense>
                }
              />
              <Route
                path="patients"
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <DoctorPatientsPage />
                  </Suspense>
                }
              />
              <Route
                path="patients/:patientNumber"
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <DoctorPatientDetailPage />
                  </Suspense>
                }
              />
            </Route>
            <Route
              path="appointments"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <AppointmentPage onAddAppointment={() => setShowAppointmentForm(true)} />
                </Suspense>
              }
            />
            <Route
              path="appointments/:appointmentNumber"
              element={<PermissionRoute permissions={['appointments.read']} />}
            >
              <Route
                index
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <AppointmentDetailPage />
                  </Suspense>
                }
              />
            </Route>
            <Route
              path="medical-records"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <MedicalRecordsList onAddRecord={() => undefined} />
                </Suspense>
              }
            />
            <Route
              path="prescriptions"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <PrescriptionList />
                </Suspense>
              }
            />
            <Route
              path="prescriptions/new"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <PrescriptionCreatePage />
                </Suspense>
              }
            />
            <Route
              path="prescriptions/:id"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <PrescriptionDetailsPage />
                </Suspense>
              }
            />
            <Route
              path="prescriptions/:id/edit"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <PrescriptionRoutePlaceholder />
                </Suspense>
              }
            />
            <Route
              path="patients/:patientId/prescriptions"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <PrescriptionDetailsPage />
                </Suspense>
              }
            />
            <Route
              path="doctors"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <DoctorList
                    onAddDoctor={() => setShowDoctorForm(true)}
                    onEditDoctor={handleEditDoctor}
                  />
                </Suspense>
              }
            />
            <Route
              path="departments"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <DepartmentList onAddDepartment={() => undefined} />
                </Suspense>
              }
            />
            <Route
              path="specializations"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <SpecializationList />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.LABORATORY_ROOT)}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <LaboratoryDashboardPage />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.LAB_TESTS)}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <LabTestCatalogPage />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.LAB_TEST_CREATE)}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <LabTestCreatePage />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.LAB_TEST_EDIT(':testCode'))}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <LabTestEditPage />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.LAB_ORDERS)}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <LabOrdersPage />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.LAB_ORDER_CREATE)}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <LabOrderCreatePage />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.LAB_ORDER_DETAILS(':id'))}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <LabOrderDetailsPage />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.LAB_RESULT_ENTRY(':orderItemId'))}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <ResultEntryPage />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.LAB_RESULT_VERIFY(':resultId'))}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <ResultVerificationPage />
                </Suspense>
              }
            />
            <Route
              path={toRoutePath(LABORATORY_ROUTES.PATIENT_LAB_HISTORY(':patientId'))}
              element={
                <Suspense fallback={<RouteLoader />}>
                  <PatientLabHistoryPage />
                </Suspense>
              }
            />
            <Route
              element={
                <PermissionRoute
                  permissions={[
                    RADIOLOGY_PERMISSIONS.ORDERS_READ,
                    RADIOLOGY_PERMISSIONS.SERVICE_MASTER_READ,
                  ]}
                />
              }
            >
              <Route
                path={toRoutePath(RADIOLOGY_ROUTES.DASHBOARD)}
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <RadiologyDashboardPage />
                  </Suspense>
                }
              />
            </Route>
            <Route
              element={
                <PermissionRoute permissions={[RADIOLOGY_PERMISSIONS.SERVICE_MASTER_READ]} />
              }
            >
              <Route
                path={toRoutePath(RADIOLOGY_ROUTES.CATEGORIES)}
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <RadiologyServiceCategoriesPage />
                  </Suspense>
                }
              />
              <Route
                path={toRoutePath(RADIOLOGY_ROUTES.SERVICES)}
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <RadiologyServicesPage />
                  </Suspense>
                }
              />
              <Route
                path={toRoutePath(RADIOLOGY_ROUTES.SERVICE_DETAILS(':id'))}
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <RadiologyServiceDetailPage />
                  </Suspense>
                }
              />
            </Route>
            <Route
              element={
                <PermissionRoute permissions={[RADIOLOGY_PERMISSIONS.SERVICE_MASTER_CREATE]} />
              }
            >
              <Route
                path="radiology/services/new"
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <RadiologyServiceFormPage />
                  </Suspense>
                }
              />
            </Route>
            <Route
              element={
                <PermissionRoute permissions={[RADIOLOGY_PERMISSIONS.SERVICE_MASTER_UPDATE]} />
              }
            >
              <Route
                path="radiology/services/:id/edit"
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <RadiologyServiceFormPage />
                  </Suspense>
                }
              />
            </Route>
            <Route element={<PermissionRoute permissions={[RADIOLOGY_PERMISSIONS.ORDERS_READ]} />}>
              <Route
                path={toRoutePath(RADIOLOGY_ROUTES.ORDERS)}
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <RadiologyOrdersPage />
                  </Suspense>
                }
              />
              <Route
                path={toRoutePath(RADIOLOGY_ROUTES.ORDER_DETAILS(':id'))}
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <RadiologyOrderDetailPage />
                  </Suspense>
                }
              />
            </Route>
            <Route element={<PermissionRoute permissions={[RADIOLOGY_PERMISSIONS.RESULTS_READ]} />}>
              <Route
                path={toRoutePath(RADIOLOGY_ROUTES.PATIENT_HISTORY(':patientId'))}
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <PatientRadiologyHistoryPage />
                  </Suspense>
                }
              />
            </Route>
            <Route
              element={<PermissionRoute permissions={[RADIOLOGY_PERMISSIONS.ORDERS_CREATE]} />}
            >
              <Route
                path={toRoutePath(RADIOLOGY_ROUTES.ORDER_CREATE)}
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <RadiologyOrderCreatePage />
                  </Suspense>
                }
              />
            </Route>
            <Route
              element={
                <PermissionRoute
                  permissions={[
                    BILLING_PERMISSIONS.READ,
                    BILLING_PERMISSIONS.CHARGE_SHEETS_READ,
                    BILLING_PERMISSIONS.SERVICES_READ,
                    BILLING_PERMISSIONS.INVOICES_SEARCH,
                    BILLING_PERMISSIONS.PAYMENTS_SEARCH,
                    BILLING_PERMISSIONS.ALLOCATIONS_SEARCH,
                    BILLING_PERMISSIONS.RECEIPTS_SEARCH,
                    BILLING_PERMISSIONS.REFUNDS_SEARCH,
                  ]}
                />
              }
            >
              <Route
                path={toRoutePath(BILLING_ROUTES.ROOT)}
                element={
                  <Suspense fallback={<RouteLoader />}>
                    <BillingLayout />
                  </Suspense>
                }
              >
                <Route
                  index
                  element={
                    <Suspense fallback={<RouteLoader />}>
                      <BillingHomePage />
                    </Suspense>
                  }
                />
                <Route
                  path="workspace"
                  element={
                    <Suspense fallback={<RouteLoader />}>
                      <PatientFinancialWorkspacePage />
                    </Suspense>
                  }
                />
                <Route
                  element={
                    <PermissionRoute permissions={[BILLING_PERMISSIONS.PATIENT_ACCOUNTS_READ]} />
                  }
                >
                  <Route
                    path="patient-financial-accounts"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <PatientAccountsPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="patient-financial-accounts/:id"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <PatientAccountDetailPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="patient-accounts"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <PatientAccountsPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="patient-accounts/:id"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <PatientAccountDetailPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={
                    <PermissionRoute permissions={[BILLING_PERMISSIONS.CHARGE_SHEETS_READ]} />
                  }
                >
                  <Route
                    path="charge-sheets"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <ChargeSheetsPage />
                      </Suspense>
                    }
                  />
                  <Route
                    element={
                      <PermissionRoute permissions={[BILLING_PERMISSIONS.CHARGE_SHEETS_CREATE]} />
                    }
                  >
                    <Route
                      path="charge-sheets/new"
                      element={
                        <Suspense fallback={<RouteLoader />}>
                          <ChargeSheetCreatePage />
                        </Suspense>
                      }
                    />
                  </Route>
                  <Route
                    element={
                      <PermissionRoute permissions={[BILLING_PERMISSIONS.CHARGE_SHEETS_UPDATE]} />
                    }
                  >
                    <Route
                      path="charge-sheets/:id/edit"
                      element={
                        <Suspense fallback={<RouteLoader />}>
                          <ChargeSheetEditPage />
                        </Suspense>
                      }
                    />
                  </Route>
                  <Route
                    path="charge-sheets/:id"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <ChargeSheetDetailPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.SERVICES_READ]} />}
                >
                  <Route
                    path="services"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <BillingServicesPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="services/radiology"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <BillingServicesPage categoryKey="radiology" />
                      </Suspense>
                    }
                  />
                  <Route
                    path="services/laboratory"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <BillingServicesPage categoryKey="laboratory" />
                      </Suspense>
                    }
                  />
                  <Route
                    path="services/consultation"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <BillingServicesPage categoryKey="consultation" />
                      </Suspense>
                    }
                  />
                  <Route
                    path="services/pharmacy"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <BillingServicesPage categoryKey="pharmacy" />
                      </Suspense>
                    }
                  />
                  <Route
                    path="services/room"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <BillingServicesPage categoryKey="room" />
                      </Suspense>
                    }
                  />
                  <Route
                    path="services/procedure"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <BillingServicesPage categoryKey="procedure" />
                      </Suspense>
                    }
                  />
                  <Route
                    path="services/nursing"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <BillingServicesPage categoryKey="nursing" />
                      </Suspense>
                    }
                  />
                  <Route
                    path="services/:serviceCode"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <BillingServiceDetailPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.INVOICES_SEARCH]} />}
                >
                  <Route
                    path="invoices"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <InvoicesPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.INVOICES_READ]} />}
                >
                  <Route
                    path="invoices/:id"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <InvoiceDetailPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.PAYMENTS_SEARCH]} />}
                >
                  <Route
                    path="payments"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <PaymentsPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.PAYMENTS_READ]} />}
                >
                  <Route
                    path="payments/:id"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <PaymentDetailPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={
                    <PermissionRoute permissions={[BILLING_PERMISSIONS.ALLOCATIONS_SEARCH]} />
                  }
                >
                  <Route
                    path="allocations"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <AllocationsPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.ALLOCATIONS_READ]} />}
                >
                  <Route
                    path="allocations/:id"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <AllocationDetailPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.RECEIPTS_SEARCH]} />}
                >
                  <Route
                    path="receipts"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <ReceiptsPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.RECEIPTS_READ]} />}
                >
                  <Route
                    path="receipts/:id"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <ReceiptDetailPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.REFUNDS_SEARCH]} />}
                >
                  <Route
                    path="refunds"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <RefundsPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.REFUNDS_READ]} />}
                >
                  <Route
                    path="refunds/:id"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <RefundDetailPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.LEDGER_READ]} />}
                >
                  <Route
                    path="ledger"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <LedgersPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="ledger/:id"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <LedgerDetailPage />
                      </Suspense>
                    }
                  />
                </Route>
                <Route
                  element={<PermissionRoute permissions={[BILLING_PERMISSIONS.ADJUSTMENTS_READ]} />}
                >
                  <Route
                    path="adjustments"
                    element={
                      <Suspense fallback={<RouteLoader />}>
                        <FinancialAdjustmentsPlaceholderPage />
                      </Suspense>
                    }
                  />
                </Route>
              </Route>
            </Route>
            <Route
              path="medicines"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <MedicineList onAddMedicine={() => undefined} />
                </Suspense>
              }
            />
            <Route
              path="icu"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <ICUList />
                </Suspense>
              }
            />
            <Route
              path="non-icu"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <NonICUList />
                </Suspense>
              }
            />
            <Route
              path="medical-tests"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <MedicalTestList />
                </Suspense>
              }
            />
            <Route path="bills" element={<Navigate to={AppRoute.AccessDenied} replace />} />
            <Route path="bills/entry" element={<Navigate to={AppRoute.AccessDenied} replace />} />
            <Route path="bills/create" element={<Navigate to={AppRoute.AccessDenied} replace />} />
            <Route
              path="about"
              element={
                <Suspense fallback={<RouteLoader />}>
                  <AboutUs />
                </Suspense>
              }
            />
            <Route path="403" element={<AccessDeniedPage />} />
            <Route path="404" element={<NotFoundPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={AppRoute.NotFound} replace />} />
      </Routes>

      {showPatientForm && (
        <PatientForm
          onSave={() => setShowPatientForm(false)}
          onCancel={() => setShowPatientForm(false)}
        />
      )}
      {showAppointmentForm && (
        <AppointmentForm
          onSave={() => setShowAppointmentForm(false)}
          onCancel={() => setShowAppointmentForm(false)}
        />
      )}
      {showDoctorForm && (
        <DoctorFormWrapper
          doctorId={editingDoctorId}
          onSave={handleCloseDoctorForm}
          onCancel={handleCloseDoctorForm}
        />
      )}
    </BrowserRouter>
  );
}
