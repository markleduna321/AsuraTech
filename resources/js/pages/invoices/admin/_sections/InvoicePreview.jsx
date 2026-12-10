import { formatDate, formatMoney, toCents, totalCents } from '@/features/invoice/invoiceMath';

const DEFAULT_MESSAGE = "I hope you're doing well. Here are the details for the recent work completed:";

/**
 * InvoicePreview — mirrors the HTML email the client will receive.
 */
export default function InvoicePreview({ form, invoiceNumber, paymentMethods = [], senderName }) {
	const total = totalCents(form.items);

	return (
		<div className="overflow-hidden rounded-lg border border-[#e0e0e0] bg-white text-[#333333] shadow-[0_30px_60px_rgba(0,0,0,0.45)] font-['Segoe_UI',Tahoma,Geneva,Verdana,sans-serif] leading-relaxed">
			<div className="flex justify-center px-6 pt-6 pb-4">
				<img src="/images/logo-transparent.png" alt="AsuraTECH Solutions" className="h-auto w-40" />
			</div>

			<div className="bg-[#1a73e8] px-6 py-6 text-center text-white">
				<h2 className="m-0 text-2xl font-semibold">Service Invoice</h2>
				<p className="mt-1 text-sm text-[#dbe8fd]">
					Invoice No. <strong className="text-white">{invoiceNumber || 'Assigned on save'}</strong>
				</p>
			</div>

			<div className="space-y-4 p-6 text-[15px]">
				<div className="flex justify-between text-[13px] text-[#555555]">
					<span><strong className="text-[#333333]">Issued:</strong> {formatDate(form.issue_date) || '—'}</span>
					{form.due_date && <span><strong className="text-[#333333]">Due:</strong> {formatDate(form.due_date)}</span>}
				</div>

				<p>Hi <strong>{form.client_name || 'Client name'}</strong>,</p>
				<p className="whitespace-pre-line">{form.message?.trim() ? form.message : DEFAULT_MESSAGE}</p>

				<div className="rounded-md border-l-4 border-[#1a73e8] bg-[#f8f9fa] p-5">
					<table className="w-full text-sm">
						<tbody>
							{form.items.map((item) => (
								<tr key={item.key}>
									<td className="border-b border-[#e0e0e0] px-1 py-2.5 font-semibold">
										{item.description || <span className="font-normal italic text-[#999999]">Service description</span>}
									</td>
									<td className="whitespace-nowrap border-b border-[#e0e0e0] px-1 py-2.5 text-right tabular-nums">
										{formatMoney(toCents(item.amount))}
									</td>
								</tr>
							))}
							<tr>
								<td className="px-1 pb-1 pt-4 font-semibold">Total Amount Due:</td>
								<td className="whitespace-nowrap px-1 pb-1 pt-4 text-right text-lg font-bold tabular-nums text-[#d93025]">
									{formatMoney(total)}
								</td>
							</tr>
						</tbody>
					</table>
				</div>

				<p className="font-semibold">Settlement Options:</p>
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					{paymentMethods.map((method) => (
						<div key={method.label} className="rounded-md border border-[#eef0f2] bg-white p-3 text-[13px]">
							<span className="mb-2 block border-b border-[#f1f1f1] pb-0.5 font-bold text-[#1a73e8]">{method.label}</span>
							<strong>Name:</strong> {method.name}<br />
							<strong>{method.field}:</strong> {method.value}
						</div>
					))}
				</div>

				<p className="pt-2">
					Please notify me once the transaction is complete so I can update your records. Should you have any
					technical questions, feel free to ask.
				</p>
				<p>
					Best regards,<br />
					<strong>{senderName}</strong><br />
					<span className="text-[13px] text-[#777777]">AsuraTECH Solutions</span>
				</p>
			</div>

			<div className="bg-[#f1f1f1] px-5 py-5 text-center text-xs text-[#777777]">
				Thank you for your continued partnership.
			</div>
		</div>
	);
}
