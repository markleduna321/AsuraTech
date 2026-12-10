import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, ArrowLeft, CheckCircle2, FilePlus2, Lock, ReceiptText, Save, Send } from 'lucide-react';
import {
	useCreateInvoiceMutation,
	useSendInvoiceMutation,
	useUpdateInvoiceMutation,
} from '@/features/invoice/invoiceApi';
import { formatMoney, todayIso, totalCents } from '@/features/invoice/invoiceMath';
import InvoiceEditor from './_sections/InvoiceEditor';
import InvoicePreview from './_sections/InvoicePreview';
import InvoiceHistory from './_sections/InvoiceHistory';
import SendConfirmModal from './_sections/SendConfirmModal';

let itemKey = 0;
const newItem = (description = '', amount = '') => ({ key: ++itemKey, description, amount });

const emptyForm = () => ({
	client_name: '',
	client_email: '',
	issue_date: todayIso(),
	due_date: '',
	message: '',
	items: [newItem()],
});

function toPayload(form) {
	return {
		client_name: form.client_name.trim(),
		client_email: form.client_email.trim(),
		issue_date: form.issue_date,
		due_date: form.due_date || null,
		message: form.message.trim() || null,
		items: form.items.map(({ description, amount }) => ({ description: description.trim(), amount: String(amount).trim() })),
	};
}

function flattenErrors(errors = {}) {
	return Object.fromEntries(Object.entries(errors).map(([key, messages]) => [key, Array.isArray(messages) ? messages[0] : messages]));
}

/**
 * Admin Invoice Page — compose, save, and email client invoices.
 * Route: /admin/invoices
 */
export default function InvoiceAdminPage({ paymentMethods = [], senderName = '' }) {
	const reduceMotion = useReducedMotion();
	const [form, setForm] = useState(emptyForm);
	const [current, setCurrent] = useState(null);
	const [errors, setErrors] = useState({});
	const [notice, setNotice] = useState(null);
	const [confirmOpen, setConfirmOpen] = useState(false);

	const [createInvoice, { isLoading: isCreating }] = useCreateInvoiceMutation();
	const [updateInvoice, { isLoading: isUpdating }] = useUpdateInvoiceMutation();
	const [sendInvoice, { isLoading: isSending }] = useSendInvoiceMutation();

	const isSaving = isCreating || isUpdating;
	const readOnly = Boolean(current && !current.is_editable);
	const totalLabel = formatMoney(totalCents(form.items));

	const fadeUp = {
		hidden: { opacity: 0, y: reduceMotion ? 0 : 20 },
		visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.45, ease: [0.33, 1, 0.68, 1] } },
	};

	const updateField = (field, value) => {
		setForm((prev) => ({ ...prev, [field]: value }));
		setErrors((prev) => ({ ...prev, [field]: undefined }));
	};

	const updateItem = (index, field, value) => {
		setForm((prev) => ({
			...prev,
			items: prev.items.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
		}));
		setErrors((prev) => ({ ...prev, [`items.${index}.${field}`]: undefined, items: undefined }));
	};

	const addItem = () => setForm((prev) => ({ ...prev, items: [...prev.items, newItem()] }));

	const removeItem = (index) => {
		setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
		// Row indexes shift after removal, so stale per-row errors no longer line up.
		setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => !key.startsWith('items'))));
	};

	const handleError = (err) => {
		if (err?.status === 422) {
			setErrors(flattenErrors(err.data?.errors));
			setNotice({ type: 'error', text: 'Please fix the highlighted fields.' });
		} else if (err?.status === 403) {
			setNotice({ type: 'error', text: 'You do not have permission to manage invoices.' });
		} else {
			setNotice({ type: 'error', text: err?.data?.message || 'Something went wrong. Please try again.' });
		}
	};

	const save = async () => {
		setNotice(null);
		try {
			const body = toPayload(form);
			const result = current
				? await updateInvoice({ id: current.id, body }).unwrap()
				: await createInvoice(body).unwrap();
			setCurrent(result.data);
			setErrors({});
			return result.data;
		} catch (err) {
			handleError(err);
			return null;
		}
	};

	const handleSaveDraft = async () => {
		const invoice = await save();
		if (invoice) setNotice({ type: 'success', text: `Draft ${invoice.invoice_number} saved.` });
	};

	const handleConfirmSend = async () => {
		const invoice = await save();
		if (!invoice) {
			setConfirmOpen(false);
			return;
		}

		try {
			const result = await sendInvoice(invoice.id).unwrap();
			setCurrent(result.data);
			setNotice({ type: 'success', text: `Invoice ${result.data.invoice_number} was sent to ${result.data.client_email}.` });
		} catch (err) {
			if (err?.data?.data) setCurrent(err.data.data);
			handleError(err);
		} finally {
			setConfirmOpen(false);
		}
	};

	const loadInvoice = (invoice) => {
		setCurrent(invoice);
		setForm({
			client_name: invoice.client_name,
			client_email: invoice.client_email,
			issue_date: invoice.issue_date,
			due_date: invoice.due_date ?? '',
			message: invoice.message ?? '',
			items: invoice.items.map((item) => newItem(item.description, item.amount)),
		});
		setErrors({});
		setNotice(null);
		window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
	};

	const startNew = () => {
		setCurrent(null);
		setForm(emptyForm());
		setErrors({});
		setNotice(null);
	};

	return (
		<>
			<Head>
				<title>Invoices | AsuraTECH</title>
				<meta name="robots" content="noindex, nofollow" />
			</Head>

			<div className="min-h-screen bg-[#080C14] relative">
				<div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
					<div className="absolute top-0 right-1/4 w-[500px] h-[500px] rounded-full bg-blue-600/8 blur-[120px]" />
					<div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] rounded-full bg-violet-600/8 blur-[120px]" />
				</div>

				<header className="relative z-20 border-b border-white/[0.06]">
					<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
						<Link href="/" className="flex items-center">
							<img src="/images/logo-reversed.png" alt="AsuraTECH Solutions" className="h-8 w-auto" />
						</Link>
						<Link
							href="/admin/certificates"
							className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-300 transition-colors"
						>
							<ArrowLeft className="w-4 h-4" />
							Certificates
						</Link>
					</div>
				</header>

				<main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
					<motion.div
						variants={fadeUp}
						initial="hidden"
						animate="visible"
						className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
					>
						<div>
							<p className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-1">Admin</p>
							<h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
								<ReceiptText className="w-7 h-7 text-blue-400" />
								Invoices
							</h1>
							<p className="mt-1 text-sm text-slate-500">Create a client invoice and email it with your settlement details.</p>
						</div>
						<button
							type="button"
							onClick={startNew}
							className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/[0.15] transition-colors"
						>
							<FilePlus2 className="w-4 h-4" />
							New invoice
						</button>
					</motion.div>

					{notice && (
						<div
							role={notice.type === 'error' ? 'alert' : 'status'}
							className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
								notice.type === 'error'
									? 'border-red-500/25 bg-red-500/[0.08] text-red-200'
									: 'border-emerald-500/25 bg-emerald-500/[0.08] text-emerald-200'
							}`}
						>
							{notice.type === 'error' ? <AlertCircle className="mt-0.5 w-4 h-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 w-4 h-4 shrink-0" />}
							<span>{notice.text}</span>
						</div>
					)}

					<div className="grid gap-8 lg:grid-cols-2 lg:items-start">
						<motion.section
							variants={fadeUp}
							initial="hidden"
							animate="visible"
							aria-labelledby="editor-title"
							className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 sm:p-6"
						>
							<div className="mb-6 flex items-center justify-between gap-3">
								<h2 id="editor-title" className="text-base font-semibold text-white">
									{current ? `Invoice ${current.invoice_number}` : 'New invoice'}
								</h2>
								{current && (
									<span className="rounded-full border border-white/[0.1] px-2.5 py-0.5 text-xs capitalize text-slate-300">
										{current.status}
									</span>
								)}
							</div>

							{readOnly && (
								<p className="mb-5 flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-3 text-sm text-slate-400">
									<Lock className="w-4 h-4 shrink-0" />
									This invoice was already sent and is kept as a read-only record.
								</p>
							)}

							{current?.status === 'failed' && current.last_error && (
								<p className="mb-5 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm text-red-300">
									Last attempt failed: {current.last_error}
								</p>
							)}

							<InvoiceEditor
								form={form}
								errors={errors}
								readOnly={readOnly}
								onChange={updateField}
								onItemChange={updateItem}
								onAddItem={addItem}
								onRemoveItem={removeItem}
							/>

							{!readOnly && (
								<div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
									<button
										type="button"
										onClick={handleSaveDraft}
										disabled={isSaving || isSending}
										className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-200 rounded-xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.07] transition-colors disabled:opacity-50"
									>
										{isSaving && !confirmOpen ? (
											<span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-transparent motion-reduce:animate-none" />
										) : (
											<Save className="w-4 h-4" />
										)}
										Save draft
									</button>
									<button
										type="button"
										onClick={() => setConfirmOpen(true)}
										disabled={isSaving || isSending}
										className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] transition-all duration-300 disabled:opacity-50"
									>
										<Send className="w-4 h-4" />
										{current?.status === 'failed' ? 'Retry sending' : 'Send invoice'}
									</button>
								</div>
							)}
						</motion.section>

						<motion.section
							variants={fadeUp}
							initial="hidden"
							animate="visible"
							aria-label="Email preview"
							className="lg:sticky lg:top-6"
						>
							<p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Email preview</p>
							<InvoicePreview
								form={form}
								invoiceNumber={current?.invoice_number}
								paymentMethods={paymentMethods}
								senderName={senderName}
							/>
						</motion.section>
					</div>

					<InvoiceHistory selectedId={current?.id} onSelect={loadInvoice} />
				</main>
			</div>

			<SendConfirmModal
				isOpen={confirmOpen}
				onClose={() => setConfirmOpen(false)}
				onConfirm={handleConfirmSend}
				isLoading={isSaving || isSending}
				clientName={form.client_name || 'the client'}
				clientEmail={form.client_email || 'no email entered'}
				totalLabel={totalLabel}
			/>
		</>
	);
}
