import { Link, useLocation } from 'react-router-dom';

export interface BreadcrumbItem {
  readonly label: string;
  readonly to?: string;
}

const createBreadcrumbs = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) {
    return [{ label: 'Dashboard' }];
  }

  return [
    { label: 'Dashboard', to: '/dashboard' },
    ...segments.map((segment, index) => ({
      label: segment.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase()),
      to: index === segments.length - 1 ? undefined : `/${segments.slice(0, index + 1).join('/')}`,
    })),
  ];
};

export function Breadcrumbs({ items }: { readonly items?: readonly BreadcrumbItem[] }) {
  const location = useLocation();
  const breadcrumbItems = items ?? createBreadcrumbs(location.pathname);
  if (breadcrumbItems.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="text-sm text-gray-500">
      <ol className="flex flex-wrap items-center gap-2">
        {breadcrumbItems.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.to ? (
              <Link to={item.to} className="hover:text-gray-900">
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-gray-700">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
