interface LoadingSkeletonProps {
  rows?: number;
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  label?: string;
}

const gridColumnClasses: Record<NonNullable<LoadingSkeletonProps['columns']>, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
};

export default function LoadingSkeleton({
  rows = 5,
  columns = 4,
  label = 'Loading content',
}: LoadingSkeletonProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden" aria-busy="true" aria-label={label}>
      <div className="p-4 border-b border-gray-200">
        <div className="h-5 w-48 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="divide-y divide-gray-200">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className={`grid ${gridColumnClasses[columns]} gap-4 p-4`}>
            {Array.from({ length: columns }).map((__, columnIndex) => (
              <div
                key={columnIndex}
                className="h-4 bg-gray-200 rounded animate-pulse"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
