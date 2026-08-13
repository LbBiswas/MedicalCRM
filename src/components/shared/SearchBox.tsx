import { Search } from 'lucide-react';
import type { InputHTMLAttributes } from 'react';

type SearchBoxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export function SearchBox({ className = '', ...props }: SearchBoxProps) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{props['aria-label'] ?? 'Search'}</span>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
        aria-hidden="true"
      />
      <input
        {...props}
        type="search"
        className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );
}
