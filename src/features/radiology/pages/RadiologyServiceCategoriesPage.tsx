import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { radiologyApi } from '../api/radiologyApi';

export default function RadiologyServiceCategoriesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState({ businessCode: '', name: '', description: '' });
  const query = useQuery({
    queryKey: ['radiology-service-categories', search],
    queryFn: () =>
      radiologyApi.searchServiceCategories({
        page: 0,
        size: 50,
        search: search || undefined,
        sortBy: 'name',
        sortDirection: 'asc',
      }),
  });
  const reset = () => {
    setEditingId('');
    setForm({ businessCode: '', name: '', description: '' });
  };
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['radiology-service-categories'] });
  const createMutation = useMutation({
    mutationFn: () => radiologyApi.createServiceCategory(form),
    onSuccess: () => {
      reset();
      refresh();
    },
  });
  const updateMutation = useMutation({
    mutationFn: () => {
      const current = query.data?.content.find((item) => item.id === editingId);
      return radiologyApi.updateServiceCategory(editingId, {
        ...form,
        expectedVersion: current?.version ?? 0,
      });
    },
    onSuccess: () => {
      reset();
      refresh();
    },
  });
  const deactivateMutation = useMutation({
    mutationFn: (input: { id: string; version: number }) =>
      radiologyApi.deactivateServiceCategory(input.id, input.version),
    onSuccess: refresh,
  });
  const reactivateMutation = useMutation({
    mutationFn: (input: { id: string; version: number }) =>
      radiologyApi.reactivateServiceCategory(input.id, input.version),
    onSuccess: refresh,
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (editingId) updateMutation.mutate();
    else createMutation.mutate();
  };

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-slate-900">Radiology Service Categories</h1>
        <p className="text-sm text-slate-600">Configure clinical radiology service categories.</p>
      </header>
      <form
        onSubmit={submit}
        className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4"
      >
        <input
          value={form.businessCode}
          onChange={(event) => setForm({ ...form, businessCode: event.target.value })}
          required
          placeholder="Business code"
          className="rounded-md border border-slate-300 px-3 py-2"
        />
        <input
          value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })}
          required
          placeholder="Category name"
          className="rounded-md border border-slate-300 px-3 py-2"
        />
        <input
          value={form.description}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
          placeholder="Description"
          className="rounded-md border border-slate-300 px-3 py-2"
        />
        <div className="flex gap-2">
          <button
            disabled={createMutation.isPending || updateMutation.isPending}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {editingId ? 'Update' : 'Create'}
          </button>
          {editingId ? (
            <button
              type="button"
              onClick={reset}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm"
            >
              Cancel
            </button>
          ) : null}
        </div>
        {createMutation.error || updateMutation.error ? (
          <p className="md:col-span-4 text-sm text-red-600">
            Unable to save category. Check duplicate code/name and try again.
          </p>
        ) : null}
      </form>
      <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by category number, code, or name"
          className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2"
        />
        {query.isLoading ? <p className="text-slate-600">Loading categories...</p> : null}
        {query.error ? <p className="text-red-600">Unable to load categories.</p> : null}
        {!query.isLoading && !query.error && query.data?.content.length === 0 ? (
          <p className="text-slate-600">No categories found.</p>
        ) : null}
        {query.data?.content.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Category</th>
                  <th className="px-3 py-2">Code</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {query.data.content.map((category) => (
                  <tr key={category.id}>
                    <td className="px-3 py-3">
                      <div className="font-medium text-blue-700">{category.categoryNumber}</div>
                      <div>{category.name}</div>
                    </td>
                    <td className="px-3 py-3">{category.businessCode}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${category.active ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'}`}
                      >
                        {category.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => {
                          setEditingId(category.id);
                          setForm({
                            businessCode: category.businessCode,
                            name: category.name,
                            description: category.description ?? '',
                          });
                        }}
                        className="mr-3 text-blue-600 hover:underline"
                      >
                        Edit
                      </button>
                      {category.active ? (
                        <button
                          onClick={() =>
                            deactivateMutation.mutate({
                              id: category.id,
                              version: category.version,
                            })
                          }
                          className="text-red-600 hover:underline"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            reactivateMutation.mutate({
                              id: category.id,
                              version: category.version,
                            })
                          }
                          className="text-green-700 hover:underline"
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </main>
  );
}
