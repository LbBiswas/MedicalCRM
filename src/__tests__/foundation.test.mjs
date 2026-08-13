import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (path) => readFile(new URL(`../../${path}`, import.meta.url), 'utf8');
const fileExists = async (path) => {
  await access(new URL(`../../${path}`, import.meta.url));
};

test('application bootstrap registers providers and query client outside main', async () => {
  const main = await readSource('src/main.tsx');
  const providers = await readSource('src/app/AppProviders.tsx');
  const queryClient = await readSource('src/app/queryClient.ts');

  assert.match(main, /<AppProviders>/);
  assert.match(providers, /QueryClientProvider/);
  assert.match(providers, /AuthProvider/);
  assert.match(providers, /GlobalErrorBoundary/);
  assert.match(queryClient, /new QueryClient/);
});

test('routing foundation contains protected and public route guards', async () => {
  const protectedRoute = await readSource('src/routes/ProtectedRoute.tsx');
  const publicRoute = await readSource('src/routes/PublicRoute.tsx');
  const router = await readSource('src/app/AppRouter.tsx');

  assert.match(protectedRoute, /Navigate/);
  assert.match(protectedRoute, /Outlet/);
  assert.match(publicRoute, /isAuthenticated/);
  assert.match(router, /Suspense/);
  assert.match(router, /AccessDeniedPage/);
  assert.match(router, /NotFoundPage/);
});

test('rbac foundation exposes permission guards and hooks', async () => {
  const guard = await readSource('src/components/shared/PermissionGuard.tsx');
  const hook = await readSource('src/hooks/usePermission.ts');
  const permissions = await readSource('src/utils/permissions.ts');

  assert.match(guard, /permissions/);
  assert.match(hook, /useAnyPermission/);
  assert.match(permissions, /hasPermission/);
});

test('api foundation normalizes errors and reuses axios instance', async () => {
  const axiosInstance = await readSource('src/services/axiosInstance.ts');
  const apiError = await readSource('src/services/apiError.ts');
  const apiClient = await readSource('src/services/apiClient.ts');

  assert.match(axiosInstance, /Authorization/);
  assert.match(axiosInstance, /X-Hospital-Id/);
  assert.match(axiosInstance, /normalizeApiError/);
  assert.match(apiError, /NormalizedApiError/);
  assert.match(apiClient, /unwrapApiResponse/);
});

test('shared infrastructure includes expected reusable components', async () => {
  const sharedIndex = await readSource('src/components/shared/index.ts');
  const errorBoundary = await readSource('src/components/shared/GlobalErrorBoundary.tsx');

  [
    'Button',
    'Input',
    'Select',
    'Textarea',
    'Checkbox',
    'Card',
    'Badge',
    'Table',
    'Pagination',
    'Modal',
    'Dialog',
    'Loader',
    'Skeleton',
    'EmptyState',
    'ErrorState',
  ].forEach((name) => assert.match(sharedIndex, new RegExp(name)));

  assert.match(errorBoundary, /componentDidCatch/);
});

test('shared base controls use approved folder-per-component structure', async () => {
  const components = [
    'Button',
    'Input',
    'Textarea',
    'Select',
    'Checkbox',
    'Radio',
    'Switch',
    'Badge',
    'Card',
  ];

  await Promise.all(
    components.flatMap((name) => [
      fileExists(`src/components/shared/${name}/${name}.tsx`),
      fileExists(`src/components/shared/${name}/${name}.types.ts`),
      fileExists(`src/components/shared/${name}/index.ts`),
    ])
  );

  const sharedIndex = await readSource('src/components/shared/index.ts');
  components.forEach((name) => assert.match(sharedIndex, new RegExp(name)));
});

test('button control supports approved variants, loading, icons and refs', async () => {
  const button = await readSource('src/components/shared/Button/Button.tsx');
  const types = await readSource('src/components/shared/Button/Button.types.ts');

  ['primary', 'secondary', 'outline', 'ghost', 'danger'].forEach((variant) =>
    assert.match(types, new RegExp(variant))
  );
  ['sm', 'md', 'lg'].forEach((size) => assert.match(types, new RegExp(size)));
  assert.match(button, /forwardRef<HTMLButtonElement/);
  assert.match(button, /Loader2/);
  assert.match(button, /leftIcon/);
  assert.match(button, /rightIcon/);
  assert.match(button, /fullWidth/);
  assert.match(button, /aria-busy/);
});

test('form controls expose labels, validation messaging and native refs', async () => {
  const input = await readSource('src/components/shared/Input/Input.tsx');
  const textarea = await readSource('src/components/shared/Textarea/Textarea.tsx');
  const select = await readSource('src/components/shared/Select/Select.tsx');

  [input, textarea, select].forEach((source) => {
    assert.match(source, /forwardRef/);
    assert.match(source, /label/);
    assert.match(source, /aria-invalid/);
    assert.match(source, /aria-describedby/);
    assert.match(source, /helperText/);
  });

  assert.match(input, /prefix/);
  assert.match(input, /suffix/);
  assert.match(textarea, /rows = 3/);
  assert.match(textarea, /resize/);
  assert.match(select, /options.map/);
  assert.match(select, /placeholder/);
});

test('choice controls are controlled and accessible', async () => {
  const checkbox = await readSource('src/components/shared/Checkbox/Checkbox.tsx');
  const radio = await readSource('src/components/shared/Radio/Radio.tsx');
  const switchControl = await readSource('src/components/shared/Switch/Switch.tsx');

  assert.match(checkbox, /type="checkbox"/);
  assert.match(checkbox, /aria-invalid/);
  assert.match(radio, /fieldset/);
  assert.match(radio, /legend/);
  assert.match(radio, /type="radio"/);
  assert.match(switchControl, /role="switch"/);
  assert.match(switchControl, /aria-checked/);
  assert.match(switchControl, /event.key === 'Enter'/);
  assert.match(switchControl, /event.key === ' '/);
});

test('display controls provide approved variants and card sections', async () => {
  const badgeTypes = await readSource('src/components/shared/Badge/Badge.types.ts');
  const card = await readSource('src/components/shared/Card/Card.tsx');

  ['default', 'success', 'warning', 'danger', 'info', 'outline'].forEach((variant) =>
    assert.match(badgeTypes, new RegExp(variant))
  );
  ['sm', 'md'].forEach((size) => assert.match(badgeTypes, new RegExp(size)));
  assert.match(card, /CardHeader/);
  assert.match(card, /CardBody/);
  assert.match(card, /CardFooter/);
  assert.match(card, /paddingClasses/);
});

test('complex shared components use approved folder-per-component structure', async () => {
  const components = [
    'DataTable',
    'Pagination',
    'Modal',
    'Dialog',
    'ConfirmDialog',
    'Tabs',
    'Breadcrumb',
    'Loader',
    'Spinner',
    'Skeleton',
    'EmptyState',
    'ErrorState',
    'Toast',
  ];

  await Promise.all(
    components.flatMap((name) => [
      fileExists(`src/components/shared/${name}/${name}.tsx`),
      fileExists(`src/components/shared/${name}/${name}.types.ts`),
      fileExists(`src/components/shared/${name}/index.ts`),
    ])
  );

  const sharedIndex = await readSource('src/components/shared/index.ts');
  components.forEach((name) => assert.match(sharedIndex, new RegExp(name)));
});

test('data table supports generic columns and loading empty error states', async () => {
  const table = await readSource('src/components/shared/DataTable/DataTable.tsx');
  const types = await readSource('src/components/shared/DataTable/DataTable.types.ts');

  assert.match(types, /DataTableColumn<TRow>/);
  assert.match(types, /DataTableProps<TRow>/);
  assert.match(table, /columns.map/);
  assert.match(table, /loadingContent/);
  assert.match(table, /emptyContent/);
  assert.match(table, /errorContent/);
  assert.match(table, /rowActions/);
  assert.match(table, /stickyHeader/);
  assert.match(table, /overflow-x-auto/);
});

test('overlay components are controlled and keyboard accessible', async () => {
  const modal = await readSource('src/components/shared/Modal/Modal.tsx');
  const dialog = await readSource('src/components/shared/Dialog/Dialog.tsx');
  const confirmDialog = await readSource('src/components/shared/ConfirmDialog/ConfirmDialog.tsx');

  assert.match(modal, /open/);
  assert.match(modal, /aria-modal="true"/);
  assert.match(modal, /role="dialog"/);
  assert.match(modal, /event.key === 'Escape'/);
  assert.match(modal, /previousElement\?\.focus/);
  assert.match(dialog, /<Modal/);
  assert.match(confirmDialog, /confirmText/);
  assert.match(confirmDialog, /cancelText/);
  assert.match(confirmDialog, /loading/);
});

test('tabs and breadcrumb expose accessible navigation semantics', async () => {
  const tabs = await readSource('src/components/shared/Tabs/Tabs.tsx');
  const breadcrumb = await readSource('src/components/shared/Breadcrumb/Breadcrumb.tsx');

  assert.match(tabs, /role="tablist"/);
  assert.match(tabs, /role="tab"/);
  assert.match(tabs, /role="tabpanel"/);
  assert.match(tabs, /ArrowLeft/);
  assert.match(tabs, /ArrowRight/);
  assert.match(breadcrumb, /aria-label="Breadcrumb"/);
  assert.match(breadcrumb, /aria-current/);
  assert.match(breadcrumb, /separator/);
});

test('loading and state components remain presentation only', async () => {
  const loader = await readSource('src/components/shared/Loader/Loader.tsx');
  const spinner = await readSource('src/components/shared/Spinner/Spinner.tsx');
  const skeleton = await readSource('src/components/shared/Skeleton/Skeleton.tsx');
  const empty = await readSource('src/components/shared/EmptyState/EmptyState.tsx');
  const error = await readSource('src/components/shared/ErrorState/ErrorState.tsx');
  const toast = await readSource('src/components/shared/Toast/Toast.tsx');

  assert.match(loader, /role="status"/);
  assert.match(spinner, /aria-label/);
  assert.match(skeleton, /width/);
  assert.match(skeleton, /height/);
  assert.doesNotMatch(skeleton, /style=/);
  assert.match(empty, /action/);
  assert.match(error, /role="alert"/);
  assert.match(error, /onRetry/);
  assert.match(toast, /success/);
  assert.match(toast, /error/);
  assert.match(toast, /warning/);
  assert.match(toast, /info/);
});

test('complex shared components do not import application infrastructure', async () => {
  const components = [
    'DataTable/DataTable.tsx',
    'Pagination/Pagination.tsx',
    'Modal/Modal.tsx',
    'Dialog/Dialog.tsx',
    'ConfirmDialog/ConfirmDialog.tsx',
    'Tabs/Tabs.tsx',
    'Breadcrumb/Breadcrumb.tsx',
    'Loader/Loader.tsx',
    'Spinner/Spinner.tsx',
    'Skeleton/Skeleton.tsx',
    'EmptyState/EmptyState.tsx',
    'ErrorState/ErrorState.tsx',
    'Toast/Toast.tsx',
  ];

  const forbidden =
    /(axios|useQuery|useMutation|react-query|apiClient|Auth|PermissionGuard|dangerouslySetInnerHTML)/;
  const sources = await Promise.all(
    components.map((path) => readSource(`src/components/shared/${path}`))
  );
  sources.forEach((source) => assert.doesNotMatch(source, forbidden));
});

test('laboratory foundation exposes approved module folders', async () => {
  const folders = [
    'api',
    'components',
    'constants',
    'hooks',
    'mappers',
    'pages',
    'permissions',
    'queryKeys',
    'services',
    'types',
    'utils',
    'validation',
  ];

  await Promise.all(
    folders.map((folder) => fileExists(`src/features/laboratory/${folder}/index.ts`))
  );

  const featureIndex = await readSource('src/features/laboratory/index.ts');
  folders
    .filter((folder) => folder !== 'components' && folder !== 'pages')
    .forEach((folder) => assert.match(featureIndex, new RegExp(`'./${folder}'`)));
});

test('laboratory API adapters match frozen backend endpoints and reuse api client', async () => {
  const sources = await Promise.all(
    [
      'labTestsApi.ts',
      'labOrdersApi.ts',
      'labOrderItemsApi.ts',
      'labResultsApi.ts',
      'patientLabHistoryApi.ts',
    ].map((file) => readSource(`src/features/laboratory/api/${file}`))
  );
  const joined = sources.join('\n');

  [
    '/lab-tests/search',
    '/lab-tests',
    '/lab-orders/search',
    '/lab-orders',
    '/lab-order-items/',
    '/lab-results/',
    '/patients/',
    '/lab-results',
  ].forEach((endpoint) => assert.match(joined, new RegExp(endpoint.replaceAll('/', '\\/'))));

  sources.forEach((source) => {
    assert.match(source, /apiClient/);
    assert.match(source, /unwrapApiResponse/);
    assert.doesNotMatch(source, /axiosInstance|new Axios|Authorization|X-Hospital-Id/);
  });
});

test('laboratory permissions and route constants are centralized', async () => {
  const permissions = await readSource(
    'src/features/laboratory/permissions/laboratory.permissions.ts'
  );
  const routes = await readSource('src/features/laboratory/constants/routes.ts');

  [
    'lab_tests.read',
    'lab_tests.create',
    'lab_tests.update',
    'lab_orders.read',
    'lab_orders.create',
    'lab_orders.update_status',
    'lab_orders.cancel',
    'lab_results.read',
    'lab_results.create',
    'lab_results.update',
    'lab_results.verify',
  ].forEach((permission) => assert.match(permissions, new RegExp(permission)));

  [
    'LABORATORY_ROOT',
    'LAB_TESTS',
    'LAB_ORDERS',
    'LAB_ORDER_DETAILS',
    'LAB_RESULT_ENTRY',
    'LAB_RESULT_VERIFY',
    'PATIENT_LAB_HISTORY',
  ].forEach((route) => assert.match(routes, new RegExp(route)));
});

test('laboratory query keys and hooks use centralized react query architecture', async () => {
  const keys = await readSource('src/features/laboratory/queryKeys/laboratory.queryKeys.ts');
  const hooks = await Promise.all(
    [
      'useLabTests.ts',
      'useLabOrders.ts',
      'useLabOrderItems.ts',
      'useLabResults.ts',
      'usePatientLabHistory.ts',
    ].map((file) => readSource(`src/features/laboratory/hooks/${file}`))
  );

  ['laboratory', 'catalog', 'orders', 'orderItems', 'results', 'history'].forEach((key) =>
    assert.match(keys, new RegExp(key))
  );
  hooks.forEach((source) => {
    assert.match(source, /laboratoryQueryKeys/);
    assert.match(source, /@tanstack\/react-query/);
    assert.doesNotMatch(source, /axios|useNavigate|PermissionGuard|from '..\/..\/..\/context/);
  });
});

test('laboratory validation schemas and mappers are foundation-only', async () => {
  const schemas = await readSource('src/features/laboratory/validation/laboratory.schemas.ts');
  const mapper = await readSource('src/features/laboratory/mappers/labOrderMapper.ts');
  const resultMapper = await readSource('src/features/laboratory/mappers/resultMapper.ts');

  [
    'createLabTestSchema',
    'createLabOrderSchema',
    'enterLabResultSchema',
    'verifyLabResultSchema',
    'patientLabHistoryQuerySchema',
  ].forEach((schema) => assert.match(schemas, new RegExp(schema)));
  assert.match(schemas, /from 'zod'/);
  assert.match(mapper, /mapLabOrderToViewModel/);
  assert.match(resultMapper, /mapPatientLabHistoryToViewModel/);
  [schemas, mapper, resultMapper].forEach((source) => {
    assert.doesNotMatch(source, /apiClient|axios|useQuery|useMutation|JSX|tsx/);
  });
});

test('lab test catalog UI implements approved components and pages only', async () => {
  const componentFiles = [
    'LabTestActions.tsx',
    'LabTestCategoryChip.tsx',
    'LabTestDetailsCard.tsx',
    'LabTestFilters.tsx',
    'LabTestForm.tsx',
    'LabTestStatusBadge.tsx',
    'LabTestTable.tsx',
  ];
  const pageFiles = ['LabTestCatalogPage.tsx', 'LabTestCreatePage.tsx', 'LabTestEditPage.tsx'];

  await Promise.all([
    ...componentFiles.map((file) => fileExists(`src/features/laboratory/components/${file}`)),
    ...pageFiles.map((file) => fileExists(`src/features/laboratory/pages/${file}`)),
  ]);

  const table = await readSource('src/features/laboratory/components/LabTestTable.tsx');
  ['Test Code', 'Test Name', 'Category', 'Price', 'Status'].forEach((column) =>
    assert.match(table, new RegExp(column))
  );
  assert.doesNotMatch(table, /Sample Type/);
});

test('lab test catalog UI uses frozen APIs hooks routes and permissions', async () => {
  const catalog = await readSource('src/features/laboratory/pages/LabTestCatalogPage.tsx');
  const create = await readSource('src/features/laboratory/pages/LabTestCreatePage.tsx');
  const edit = await readSource('src/features/laboratory/pages/LabTestEditPage.tsx');
  const form = await readSource('src/features/laboratory/components/LabTestForm.tsx');
  const router = await readSource('src/app/AppRouter.tsx');
  const sidebar = await readSource('src/layouts/Sidebar.tsx');

  [
    'useLabTests',
    'useActivateLabTest',
    'useDeactivateLabTest',
    'LABORATORY_ROUTES',
    'LABORATORY_PERMISSIONS',
  ].forEach((token) => assert.match(catalog, new RegExp(token)));
  assert.match(create, /useCreateLabTest/);
  assert.match(edit, /useUpdateLabTest/);
  assert.match(edit, /useLabTest/);
  assert.match(form, /useForm/);
  assert.match(form, /createLabTestSchema/);
  assert.match(form, /updateLabTestSchema/);
  assert.match(form, /expectedVersion/);
  assert.doesNotMatch(form, /hospitalId|createdAt|updatedAt|createdBy|updatedBy/);
  assert.match(router, /LabTestCatalogPage/);
  assert.match(router, /LABORATORY_ROUTES\.LAB_TESTS/);
  assert.match(sidebar, /LABORATORY_PERMISSIONS\.LAB_TESTS_READ/);
});

test('lab orders UI implements approved components and pages only', async () => {
  const componentFiles = [
    'LabOrdersTable.tsx',
    'LabOrderFilters.tsx',
    'LabOrderStatusBadge.tsx',
    'LabOrderPriorityBadge.tsx',
    'LabOrderDetailsCard.tsx',
    'LabOrderSummary.tsx',
    'LabOrderActions.tsx',
    'LabOrderItemsList.tsx',
    'LabOrderCancelDialog.tsx',
    'LabOrderForm.tsx',
    'LabTestSelectionList.tsx',
  ];
  const pageFiles = ['LabOrdersPage.tsx', 'LabOrderCreatePage.tsx', 'LabOrderDetailsPage.tsx'];

  await Promise.all([
    ...componentFiles.map((file) => fileExists(`src/features/laboratory/components/${file}`)),
    ...pageFiles.map((file) => fileExists(`src/features/laboratory/pages/${file}`)),
  ]);

  const table = await readSource('src/features/laboratory/components/LabOrdersTable.tsx');
  ['Order Number', 'Patient', 'Doctor', 'Order Date', 'Priority', 'Status'].forEach((column) =>
    assert.match(table, new RegExp(column))
  );
  assert.doesNotMatch(
    table,
    /Billing Status|Sample Status|Verification Status|Print Status|Result Status/
  );
});

test('lab orders UI reuses frozen APIs hooks routes permissions and DTO validation', async () => {
  const list = await readSource('src/features/laboratory/pages/LabOrdersPage.tsx');
  const create = await readSource('src/features/laboratory/pages/LabOrderCreatePage.tsx');
  const details = await readSource('src/features/laboratory/pages/LabOrderDetailsPage.tsx');
  const form = await readSource('src/features/laboratory/components/LabOrderForm.tsx');
  const selector = await readSource('src/features/laboratory/components/LabTestSelectionList.tsx');
  const cancelDialog = await readSource(
    'src/features/laboratory/components/LabOrderCancelDialog.tsx'
  );
  const router = await readSource('src/app/AppRouter.tsx');
  const sidebar = await readSource('src/layouts/Sidebar.tsx');

  ['useLabOrders', 'useCancelLabOrder', 'LABORATORY_ROUTES', 'LABORATORY_PERMISSIONS'].forEach(
    (token) => assert.match(list, new RegExp(token))
  );
  assert.match(create, /useCreateLabOrder/);
  assert.match(details, /useLabOrder/);
  assert.match(form, /useForm/);
  assert.match(form, /createLabOrderSchema/);
  assert.match(form, /PatientSelector/);
  assert.match(form, /DoctorSelector/);
  assert.match(selector, /useLabTests/);
  assert.match(cancelDialog, /expectedVersion|Cancellation Reason/);
  assert.match(list, /expectedVersion: pendingCancel\.version/);
  assert.match(details, /expectedVersion: pendingCancel\.version/);
  assert.doesNotMatch(form, /createdAt|updatedAt|createdBy|updatedBy|version|expectedVersion/);
  assert.doesNotMatch(
    list + create,
    /useUpdateLabOrderStatus|useUpdateLabOrderItemStatus|useEnterLabResult|useVerifyLabResult/
  );
  assert.doesNotMatch(details, /useUpdateLabOrderStatus|useEnterLabResult|useVerifyLabResult/);
  assert.match(router, /LabOrdersPage/);
  assert.match(router, /LABORATORY_ROUTES\.LAB_ORDERS/);
  assert.match(sidebar, /LABORATORY_PERMISSIONS\.LAB_ORDERS_READ/);
});

test('lab order item lifecycle UI embeds into order details without new routes', async () => {
  const componentFiles = [
    'LabOrderItemsTable.tsx',
    'LabOrderItemStatusBadge.tsx',
    'LabOrderItemTimeline.tsx',
    'LabOrderItemDetailsCard.tsx',
    'LabOrderItemActions.tsx',
    'LabOrderItemStatusDialog.tsx',
  ];

  await Promise.all(
    componentFiles.map((file) => fileExists(`src/features/laboratory/components/${file}`))
  );

  const details = await readSource('src/features/laboratory/pages/LabOrderDetailsPage.tsx');
  const router = await readSource('src/app/AppRouter.tsx');
  const routes = await readSource('src/features/laboratory/constants/routes.ts');

  assert.match(details, /LabOrderItemDetailsCard/);
  assert.match(details, /LabOrderItemStatusDialog/);
  assert.match(details, /useLabOrderItem/);
  assert.match(details, /useUpdateLabOrderItemStatus/);
  assert.doesNotMatch(router, /LabOrderItemLifecyclePage|LAB_ORDER_ITEMS|LAB_ORDER_ITEM_DETAILS/);
  assert.doesNotMatch(routes, /LAB_ORDER_ITEMS|LAB_ORDER_ITEM_DETAILS|LAB_ORDER_ITEM_LIFECYCLE/);
});

test('lab order item lifecycle UI uses approved columns statuses permissions and payload only', async () => {
  const table = await readSource('src/features/laboratory/components/LabOrderItemsTable.tsx');
  const dialog = await readSource(
    'src/features/laboratory/components/LabOrderItemStatusDialog.tsx'
  );
  const timeline = await readSource('src/features/laboratory/components/LabOrderItemTimeline.tsx');
  const details = await readSource('src/features/laboratory/pages/LabOrderDetailsPage.tsx');
  const constants = await readSource('src/features/laboratory/constants/laboratory.constants.ts');

  ['Item Number', 'Lab Test', 'Test Code', 'Category', 'Current Status', 'Last Updated'].forEach(
    (column) => assert.match(table, new RegExp(column))
  );
  assert.doesNotMatch(
    table,
    /Assigned Technician|Sample Collector|Verifier|Billing|Result|Workflow/
  );
  [
    'ORDERED',
    'SAMPLE_COLLECTED',
    'SAMPLE_RECEIVED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED',
  ].forEach((status) => assert.match(constants, new RegExp(status)));
  assert.match(dialog, /LAB_ORDER_ITEM_STATUS/);
  assert.match(dialog, /updateLabOrderItemStatusSchema/);
  assert.match(dialog, /expectedVersion: item\.version/);
  assert.doesNotMatch(dialog, /notes|comments|reason|attachments/);
  assert.match(details, /LABORATORY_PERMISSIONS\.LAB_ORDERS_UPDATE_STATUS/);
  assert.doesNotMatch(details, /lab_order_items\.read|lab_order_items\.update_status/);
  assert.match(timeline, /sampleCollectedAt/);
  assert.match(timeline, /sampleReceivedAt/);
  assert.match(timeline, /testingStartedAt/);
  assert.match(timeline, /completedAt/);
  assert.match(timeline, /cancelledAt/);
  assert.doesNotMatch(timeline, /sampleCollectedById|sampleReceivedById|actor|userName/);
});

test('result entry UI registers frozen route and implements approved components', async () => {
  const componentFiles = [
    'ResultEntryHeader.tsx',
    'ResultEntryForm.tsx',
    'ResultEntryActions.tsx',
    'ResultEntryValidationSummary.tsx',
    'ResultEntryPatientSummaryCard.tsx',
    'ResultEntryOrderSummaryCard.tsx',
    'ResultEntryTestInformationCard.tsx',
  ];

  await Promise.all([
    ...componentFiles.map((file) => fileExists(`src/features/laboratory/components/${file}`)),
    fileExists('src/features/laboratory/pages/ResultEntryPage.tsx'),
  ]);

  const router = await readSource('src/app/AppRouter.tsx');
  const page = await readSource('src/features/laboratory/pages/ResultEntryPage.tsx');

  assert.match(router, /ResultEntryPage/);
  assert.match(router, /LABORATORY_ROUTES\.LAB_RESULT_ENTRY\(':orderItemId'\)/);
  assert.match(page, /useLabOrderItem/);
  assert.match(page, /useEnterLabResult/);
  assert.match(page, /LABORATORY_PERMISSIONS\.LAB_RESULTS_CREATE/);
});

test('result entry UI uses frozen DTO fields and excludes unsupported workflows', async () => {
  const form = await readSource('src/features/laboratory/components/ResultEntryForm.tsx');
  const page = await readSource('src/features/laboratory/pages/ResultEntryPage.tsx');
  const summary = await readSource(
    'src/features/laboratory/components/ResultEntryPatientSummaryCard.tsx'
  );

  ['resultText', 'resultJson', 'abnormalFlag', 'referenceRange', 'unit', 'interpretation'].forEach(
    (field) => assert.match(form, new RegExp(field))
  );
  assert.match(form, /enterLabResultSchema/);
  assert.match(form, /JSON\.parse/);
  assert.match(form, /BeforeUnloadEvent/);
  assert.match(page, /LABORATORY_ROUTES\.LAB_ORDER_DETAILS\(item\.labOrderId\)/);
  assert.match(summary, /not included in the frozen order item result-entry contract/);

  [form, page].forEach((source) => {
    assert.doesNotMatch(source, /expectedVersion/);
    assert.doesNotMatch(source, /useUpdateLabResult|useVerifyLabResult|usePatientLabHistory/);
    assert.doesNotMatch(
      source,
      /Save Draft|Autosave|Auto Interpretation|Doctor Approval|Reference Range Calculation/
    );
  });
});

test('result verification UI registers frozen route and implements approved components', async () => {
  const componentFiles = [
    'ResultVerificationHeader.tsx',
    'ResultVerificationResultCard.tsx',
    'ResultVerificationPatientSummaryCard.tsx',
    'ResultVerificationOrderSummaryCard.tsx',
    'ResultVerificationTestInformationCard.tsx',
    'ResultVerificationStatusCard.tsx',
    'ResultVerificationForm.tsx',
    'ResultVerificationActions.tsx',
    'ResultVerificationConfirmationDialog.tsx',
  ];

  await Promise.all([
    ...componentFiles.map((file) => fileExists(`src/features/laboratory/components/${file}`)),
    fileExists('src/features/laboratory/pages/ResultVerificationPage.tsx'),
  ]);

  const router = await readSource('src/app/AppRouter.tsx');
  const page = await readSource('src/features/laboratory/pages/ResultVerificationPage.tsx');

  assert.match(router, /ResultVerificationPage/);
  assert.match(router, /LABORATORY_ROUTES\.LAB_RESULT_VERIFY\(':resultId'\)/);
  assert.match(page, /useLabResult/);
  assert.match(page, /useVerifyLabResult/);
  assert.match(page, /useLabOrderItem/);
  assert.match(page, /useLabOrder/);
  assert.match(page, /LABORATORY_PERMISSIONS\.LAB_RESULTS_READ/);
  assert.match(page, /LABORATORY_PERMISSIONS\.LAB_RESULTS_VERIFY/);
});

test('result verification UI uses frozen DTO fields and optimistic locking source only', async () => {
  const form = await readSource('src/features/laboratory/components/ResultVerificationForm.tsx');
  const resultCard = await readSource(
    'src/features/laboratory/components/ResultVerificationResultCard.tsx'
  );
  const statusCard = await readSource(
    'src/features/laboratory/components/ResultVerificationStatusCard.tsx'
  );
  const page = await readSource('src/features/laboratory/pages/ResultVerificationPage.tsx');

  [
    'resultText',
    'resultJson',
    'abnormalFlag',
    'referenceRange',
    'unit',
    'interpretation',
    'enteredBy',
    'verifiedBy',
    'verifiedAt',
    'publishedAt',
    'createdAt',
    'updatedAt',
    'version',
  ].forEach((field) => assert.match(resultCard + statusCard, new RegExp(field)));

  assert.match(form, /verifyLabResultSchema/);
  assert.match(form, /verificationNotes/);
  assert.match(form, /expectedVersion: result\.version/);
  assert.doesNotMatch(form, /version \+|version\+\+|Date\.now|Math\.random/);
  assert.doesNotMatch(form + page, /verifierId|hospitalId|audit|createdBy|updatedBy/);
  assert.doesNotMatch(
    form + page,
    /verificationReason|approvalNotes|doctorComment|reviewScore|qualityFlags/
  );
});

test('result verification UI excludes unsupported workflows', async () => {
  const sources = await Promise.all(
    [
      'ResultVerificationPage.tsx',
      'ResultVerificationForm.tsx',
      'ResultVerificationResultCard.tsx',
      'ResultVerificationConfirmationDialog.tsx',
    ].map((file) =>
      file.endsWith('Page.tsx')
        ? readSource(`src/features/laboratory/pages/${file}`)
        : readSource(`src/features/laboratory/components/${file}`)
    )
  );
  const joined = sources.join('\n');

  assert.doesNotMatch(joined, /useEnterLabResult|useUpdateLabResult|usePatientLabHistory/);
  assert.doesNotMatch(
    joined,
    /Result Entry|Edit Result|Print|Billing|Publication Workflow|Electronic Signature|Critical Result|Dual Verification/
  );
  assert.doesNotMatch(joined, /dangerouslySetInnerHTML|console\./);
});

test('patient lab history UI registers frozen route and implements approved components', async () => {
  const componentFiles = [
    'PatientLabHistoryHeader.tsx',
    'PatientLabHistoryTable.tsx',
    'PatientLabHistoryFilters.tsx',
    'PatientLabHistoryPagination.tsx',
    'PatientLabHistoryEmptyState.tsx',
    'PatientLabHistoryStatusBadge.tsx',
    'PatientLabHistoryResultSummary.tsx',
  ];

  await Promise.all([
    ...componentFiles.map((file) => fileExists(`src/features/laboratory/components/${file}`)),
    fileExists('src/features/laboratory/pages/PatientLabHistoryPage.tsx'),
  ]);

  const router = await readSource('src/app/AppRouter.tsx');
  const page = await readSource('src/features/laboratory/pages/PatientLabHistoryPage.tsx');

  assert.match(router, /PatientLabHistoryPage/);
  assert.match(router, /LABORATORY_ROUTES\.PATIENT_LAB_HISTORY\(':patientId'\)/);
  assert.match(page, /usePatientLabHistory/);
  assert.match(page, /LABORATORY_PERMISSIONS\.LAB_RESULTS_READ/);
});

test('patient lab history UI uses frozen DTO fields filters sorting and pagination only', async () => {
  const page = await readSource('src/features/laboratory/pages/PatientLabHistoryPage.tsx');
  const table = await readSource('src/features/laboratory/components/PatientLabHistoryTable.tsx');
  const filters = await readSource(
    'src/features/laboratory/components/PatientLabHistoryFilters.tsx'
  );
  const pagination = await readSource(
    'src/features/laboratory/components/PatientLabHistoryPagination.tsx'
  );
  const summary = await readSource(
    'src/features/laboratory/components/PatientLabHistoryResultSummary.tsx'
  );

  [
    'resultId',
    'orderNumber',
    'orderDate',
    'testName',
    'testCode',
    'category',
    'doctor',
    'verifiedAt',
    'publishedAt',
    'resultText',
    'resultJson',
    'unit',
    'referenceRange',
    'interpretation',
    'abnormalFlag',
  ].forEach((field) => assert.match(table + summary, new RegExp(field)));

  ['dateFrom', 'dateTo', 'categoryCode', 'doctorId', 'abnormalFlag'].forEach((field) =>
    assert.match(filters, new RegExp(field))
  );
  ['sortBy', 'sortDirection', 'VERIFIED_AT', 'PUBLISHED_AT', 'ORDER_DATE', 'TEST_NAME'].forEach(
    (field) => assert.match(filters + page, new RegExp(field))
  );
  assert.match(page, /page: 0/);
  assert.match(page, /size: LABORATORY_LIMITS\.DEFAULT_PAGE_SIZE/);
  assert.match(pagination, /Pagination/);
});

test('patient lab history UI is read only and excludes unsupported workflows', async () => {
  const sources = await Promise.all(
    [
      'PatientLabHistoryPage.tsx',
      'PatientLabHistoryTable.tsx',
      'PatientLabHistoryFilters.tsx',
      'PatientLabHistoryPagination.tsx',
      'PatientLabHistoryResultSummary.tsx',
    ].map((file) =>
      file.endsWith('Page.tsx')
        ? readSource(`src/features/laboratory/pages/${file}`)
        : readSource(`src/features/laboratory/components/${file}`)
    )
  );
  const joined = sources.join('\n');

  assert.doesNotMatch(
    joined,
    /useEnterLabResult|useVerifyLabResult|useUpdateLabResult|useCreateLabOrder|useCancelLabOrder/
  );
  assert.doesNotMatch(
    joined,
    /Edit|Delete|Verify Result|Submit Result|Print|Billing|Export|Trend|Chart|Bulk/
  );
  assert.doesNotMatch(joined, /dangerouslySetInnerHTML|console\./);
});
