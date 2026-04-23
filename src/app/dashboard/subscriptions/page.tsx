'use client';

import { useState } from 'react';
import { DataTable, EmptyState } from '@varity-labs/ui-kit';
import { Button, Input, Dialog, useToast } from '@varity-labs/ui-kit';
import { useSubscriptions } from '@/lib/hooks';
import type { Subscription } from '@/types';
import { Plus } from 'lucide-react';

const EMPTY_FORM = { plan: '', status: '', amount: 0, renewsAt: '' };

export default function SubscriptionsPage() {
  const toast = useToast();
  const { data: items, loading, error, create, remove, refresh } = useSubscriptions();

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate() {
    if (!form.plan.trim()) { toast.error('Plan is required'); return; }
    if (!form.status.trim()) { toast.error('Status is required'); return; }
    if (!form.renewsAt.trim()) { toast.error('Renews At is required'); return; }
    setSubmitting(true);
    try {
      await create(form as Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>);
      toast.success('Subscription created');
      setCreateOpen(false);
      setForm(EMPTY_FORM);
    } catch {
      toast.error('Failed to create subscription');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await remove(id);
      toast.success('Subscription deleted');
    } catch {
      toast.error('Failed to delete');
    }
  }

  const columns = [
    { key: 'plan', header: 'Plan', sortable: true },
    { key: 'status', header: 'Status', sortable: true },
    { key: 'amount', header: 'Amount', sortable: true },
    { key: 'renewsAt', header: 'Renews At', sortable: true },
    {
      key: 'actions',
      header: '',
      render: (_: unknown, row: Subscription) => (
        <button onClick={() => handleDelete(row.id)} className="text-red-600 hover:text-red-800 text-sm">
          Delete
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
          <p className="mt-1 text-sm text-gray-600">Manage your subscriptions.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)} icon={<Plus className="h-4 w-4" />}>
          New Subscription
        </Button>
      </div>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="Create Subscription">
        <div className="space-y-4">
          <Input label="Plan" value={form.plan} onChange={(e) => setForm(prev => ({ ...prev, plan: e.target.value }))} />
          <Input label="Status" value={form.status} onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value }))} />
          <Input label="Amount" type="number" value={String(form.amount)} onChange={(e) => setForm(prev => ({ ...prev, amount: Number(e.target.value) }))} />
          <Input label="Renews At" value={form.renewsAt} onChange={(e) => setForm(prev => ({ ...prev, renewsAt: e.target.value }))} />
          <Button onClick={handleCreate} loading={submitting}>Create</Button>
        </div>
      </Dialog>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">Failed to load subscriptions.</p>
          <button onClick={refresh} className="text-sm text-red-700 underline">Retry</button>
        </div>
      )}

      {!loading && items.length === 0 ? (
        <EmptyState
          title="No subscriptions yet"
          description="Create your first subscription."
          action={{ label: 'Create Subscription', onClick: () => setCreateOpen(true) }}
        />
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <DataTable columns={columns} data={items} loading={loading} pagination pageSize={10} hoverable />
        </div>
      )}
    </div>
  );
}
