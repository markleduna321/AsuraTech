import { useState } from 'react';
import { History, RefreshCw } from 'lucide-react';
import Skeleton from '@/components/ui/Skeleton';
import { useGetInvoicesQuery } from '@/features/invoice/invoiceApi';
import { formatDate } from '@/features/invoice/invoiceMath';

const STATUS_STYLES = {
	draft: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
	sending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
	sent: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
	failed: 'bg-red-500/15 text-red-300 border-red-500/30',
};

/**
 * InvoiceHistory — saved drafts and sent invoices.
 */
export default function InvoiceHistory({ selectedId, onSelect }) {
	const [page, setPage] = useState(1);
	const { data, isLoading, isFetching, isError, refetch } = useGetInvoicesQuery({ page, perPage: 10 });

	const invoices = data?.data ?? [];
	const meta = data?.meta;

	return (
		<section aria-labelledby="invoice-history-title" className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 sm:p-6">
			<div className="mb-4 flex items-center justify-between">
				<h2 id="invoice-history-title" className="flex items-center gap-2 text-base font-semibold text-white">
					<History className="w-4 h-4 text-blue-400" />
					Invoice history
				</h2>
				{isFetching && !isLoading && <span className="text-xs text-slate-500">Refreshing…</span>}
			</div>

			{isLoading ? (
				<div className="space-y-3">
					{[0, 1, 2].map((i) => (
						<Skeleton key={i} className="h-14 w-full rounded-xl !bg-white/[0.05]" />
					))}
				</div>
			) : isError ? (
				<div className="rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 text-sm text-red-300 flex items-center justify-between gap-3">
					<span>Could not load invoices.</span>
					<button
						type="button"
						onClick={refetch}
						className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-red-200 hover:bg-red-500/10 transition-colors"
					>
						<RefreshCw className="w-3.5 h-3.5" /> Retry
					</button>
				</div>
			) : invoices.length === 0 ? (
				<p className="rounded-xl border border-dashed border-white/[0.08] p-8 text-center text-sm text-slate-500">
					No invoices yet. Saved drafts and sent invoices will appear here.
				</p>
			) : (
				<>
					<ul className="divide-y divide-white/[0.05]">
						{invoices.map((invoice) => (
							<li key={invoice.id}>
								<button
									type="button"
									onClick={() => onSelect(invoice)}
									aria-current={selectedId === invoice.id ? 'true' : undefined}
									className={`w-full flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl px-3 py-3 text-left transition-colors hover:bg-white/[0.04] ${selectedId === invoice.id ? 'bg-blue-500/[0.08]' : ''}`}
								>
									<span className="w-32 shrink-0 font-mono text-xs text-slate-400">{invoice.invoice_number}</span>
									<span className="min-w-0 flex-1">
										<span className="block truncate text-sm font-medium text-white">{invoice.client_name}</span>
										<span className="block truncate text-xs text-slate-500">{invoice.client_email}</span>
									</span>
									<span className="text-xs text-slate-500">
										{invoice.sent_at ? `Sent ${formatDate(invoice.sent_at.slice(0, 10))}` : `Issued ${formatDate(invoice.issue_date)}`}
									</span>
									<span className="w-32 text-right text-sm font-semibold tabular-nums text-white">{invoice.total_formatted}</span>
									<span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[invoice.status] ?? STATUS_STYLES.draft}`}>
										{invoice.status}
									</span>
								</button>
							</li>
						))}
					</ul>

					{meta && meta.last_page > 1 && (
						<div className="mt-4 flex items-center justify-between text-sm text-slate-400">
							<button
								type="button"
								onClick={() => setPage((p) => Math.max(1, p - 1))}
								disabled={page <= 1}
								className="rounded-lg px-3 py-1.5 hover:bg-white/[0.05] disabled:opacity-40"
							>
								Previous
							</button>
							<span>Page {meta.current_page} of {meta.last_page}</span>
							<button
								type="button"
								onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
								disabled={page >= meta.last_page}
								className="rounded-lg px-3 py-1.5 hover:bg-white/[0.05] disabled:opacity-40"
							>
								Next
							</button>
						</div>
					)}
				</>
			)}
		</section>
	);
}
