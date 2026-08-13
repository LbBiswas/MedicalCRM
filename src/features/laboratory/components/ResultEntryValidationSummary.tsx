interface ResultEntryValidationSummaryProps {
  readonly errors: readonly string[];
}

export function ResultEntryValidationSummary({ errors }: ResultEntryValidationSummaryProps) {
  if (errors.length === 0) return null;

  return (
    <div
      className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      role="alert"
    >
      <p className="font-medium">Please correct the following:</p>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {errors.map((error) => (
          <li key={error}>{error}</li>
        ))}
      </ul>
    </div>
  );
}
