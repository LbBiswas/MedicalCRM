import { Loader } from './Loader';

export function RouteLoader({ label = 'Loading page...' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader label={label} />
    </div>
  );
}
