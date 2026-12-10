import { Plus, Trash2 } from 'lucide-react';
import InputError from '@/components/ui/InputError';
import { formatMoney, totalCents } from '@/features/invoice/invoiceMath';

const inputClass =
	'w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-blue-500/60 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 transition-colors';

function Field({ id, label, error, optional = false, children }) {
	return (
		<div>
			<label htmlFor={id} className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
				{label}
				{optional && <span className="ml-1 normal-case tracking-normal font-normal text-slate-600">(optional)</span>}
			</label>
			{children}
			<InputError message={error} className="mt-1.5 !text-red-400 text-xs" />
		</div>
	);
}

/**
 * InvoiceEditor — client details and repeatable service / amount rows.
 */
export default function InvoiceEditor({ form, errors, readOnly, onChange, onItemChange, onAddItem, onRemoveItem }) {
	const total = totalCents(form.items);

	return (
		<fieldset disabled={readOnly} className="space-y-6">
			<legend className="sr-only">Invoice details</legend>

			<div className="grid gap-4 sm:grid-cols-2">
				<Field id="client_name" label="Client name" error={errors.client_name}>
					<input
						id="client_name"
						type="text"
						className={inputClass}
						value={form.client_name}
						onChange={(e) => onChange('client_name', e.target.value)}
						placeholder="Skybridge Team"
						aria-invalid={Boolean(errors.client_name)}
					/>
				</Field>
				<Field id="client_email" label="Client email" error={errors.client_email}>
					<input
						id="client_email"
						type="email"
						className={inputClass}
						value={form.client_email}
						onChange={(e) => onChange('client_email', e.target.value)}
						placeholder="billing@client.com"
						aria-invalid={Boolean(errors.client_email)}
					/>
				</Field>
				<Field id="issue_date" label="Issue date" error={errors.issue_date}>
					<input
						id="issue_date"
						type="date"
						className={`${inputClass} [color-scheme:dark]`}
						value={form.issue_date}
						onChange={(e) => onChange('issue_date', e.target.value)}
						aria-invalid={Boolean(errors.issue_date)}
					/>
				</Field>
				<Field id="due_date" label="Due date" optional error={errors.due_date}>
					<input
						id="due_date"
						type="date"
						className={`${inputClass} [color-scheme:dark]`}
						value={form.due_date}
						onChange={(e) => onChange('due_date', e.target.value)}
						aria-invalid={Boolean(errors.due_date)}
					/>
				</Field>
			</div>

			<Field id="message" label="Message" optional error={errors.message}>
				<textarea
					id="message"
					rows={3}
					className={`${inputClass} resize-y`}
					value={form.message}
					onChange={(e) => onChange('message', e.target.value)}
					placeholder="I hope you're doing well. Here are the details for the recent work completed:"
				/>
			</Field>

			<div>
				<div className="mb-2 flex items-center justify-between">
					<span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Services &amp; amounts</span>
					<span className="text-xs text-slate-600">Amounts in PHP</span>
				</div>

				<ul className="space-y-3">
					{form.items.map((item, index) => (
						<li key={item.key} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
							<div className="flex gap-3">
								<div className="flex-1 min-w-0">
									<label htmlFor={`item-desc-${item.key}`} className="sr-only">Service {index + 1} description</label>
									<input
										id={`item-desc-${item.key}`}
										type="text"
										className={inputClass}
										value={item.description}
										onChange={(e) => onItemChange(index, 'description', e.target.value)}
										placeholder="e.g. TimeSync Monthly Subscription"
										aria-invalid={Boolean(errors[`items.${index}.description`])}
									/>
									<InputError message={errors[`items.${index}.description`]} className="mt-1.5 !text-red-400 text-xs" />
								</div>
								<div className="w-36 shrink-0">
									<label htmlFor={`item-amount-${item.key}`} className="sr-only">Service {index + 1} amount</label>
									<input
										id={`item-amount-${item.key}`}
										type="number"
										inputMode="decimal"
										min="0"
										step="0.01"
										className={`${inputClass} text-right tabular-nums`}
										value={item.amount}
										onChange={(e) => onItemChange(index, 'amount', e.target.value)}
										placeholder="0.00"
										aria-invalid={Boolean(errors[`items.${index}.amount`])}
									/>
									<InputError message={errors[`items.${index}.amount`]} className="mt-1.5 !text-red-400 text-xs" />
								</div>
								{!readOnly && (
									<button
										type="button"
										onClick={() => onRemoveItem(index)}
										disabled={form.items.length === 1}
										className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-500"
										aria-label={`Remove service ${index + 1}`}
									>
										<Trash2 className="w-4 h-4" />
									</button>
								)}
							</div>
						</li>
					))}
				</ul>
				<InputError message={errors.items} className="mt-2 !text-red-400 text-xs" />

				{!readOnly && (
					<button
						type="button"
						onClick={onAddItem}
						disabled={form.items.length >= 50}
						className="mt-3 inline-flex items-center gap-2 rounded-xl border border-dashed border-white/[0.12] px-4 py-2 text-sm text-slate-300 hover:border-blue-500/50 hover:text-white transition-colors disabled:opacity-40"
					>
						<Plus className="w-4 h-4" />
						Add service
					</button>
				)}
			</div>

			<div className="flex items-center justify-between rounded-xl border border-blue-500/20 bg-blue-500/[0.06] px-4 py-3">
				<span className="text-sm font-semibold text-slate-300">Total amount due</span>
				<span className="text-xl font-bold tabular-nums text-white" aria-live="polite">{formatMoney(total)}</span>
			</div>
		</fieldset>
	);
}
