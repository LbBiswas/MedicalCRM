import { DocumentDataTable } from '../../document-framework';

export interface ClinicalResultTableRow extends Record<string, unknown> {
  readonly testName: string;
  readonly result?: string;
  readonly unit?: string;
  readonly referenceRange?: string;
  readonly status?: string;
  readonly notes?: string;
}

const textOrDash = (value?: string): string => {
  if (!value) return '-';
  return value;
};

export function ClinicalResultTable({
  rows,
}: {
  readonly rows: readonly ClinicalResultTableRow[];
}) {
  return (
    <DocumentDataTable
      rows={rows}
      getRowKey={(row, index) => `${row.testName}-${index}`}
      columns={[
        { id: 'testName', header: 'Test Name', cell: (row) => row.testName },
        { id: 'result', header: 'Result', cell: (row) => textOrDash(row.result) },
        { id: 'unit', header: 'Unit', cell: (row) => textOrDash(row.unit) },
        {
          id: 'referenceRange',
          header: 'Reference Range',
          cell: (row) => textOrDash(row.referenceRange),
        },
        { id: 'status', header: 'Status', cell: (row) => textOrDash(row.status) },
        { id: 'notes', header: 'Notes', cell: (row) => textOrDash(row.notes) },
      ]}
    />
  );
}
