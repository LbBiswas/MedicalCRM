import { ChevronRight } from 'lucide-react';
import type { BreadcrumbProps } from './Breadcrumb.types';

export function Breadcrumb({
  className = '',
  items,
  separator,
  'data-testid': dataTestId,
}: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={className} data-testid={dataTestId}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-gray-600">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-1">
              {index > 0 && (
                <span className="text-gray-400" aria-hidden="true">
                  {separator ?? <ChevronRight className="h-4 w-4" />}
                </span>
              )}
              {item.href && !current ? (
                <a
                  href={item.href}
                  className="inline-flex items-center gap-1 rounded-sm hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </a>
              ) : (
                <span
                  className="inline-flex items-center gap-1 font-medium text-gray-900"
                  aria-current={current ? 'page' : undefined}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
