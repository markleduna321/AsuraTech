import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Send, X } from 'lucide-react';

/**
 * SendConfirmModal — confirms before emailing the invoice to the client.
 */
export default function SendConfirmModal({ isOpen, onClose, onConfirm, isLoading, clientName, clientEmail, totalLabel }) {
	return (
		<Transition appear show={isOpen} as={Fragment}>
			<Dialog as="div" className="relative z-50" onClose={isLoading ? () => {} : onClose}>
				<Transition.Child
					as={Fragment}
					enter="ease-out duration-300 motion-reduce:duration-0"
					enterFrom="opacity-0"
					enterTo="opacity-100"
					leave="ease-in duration-200 motion-reduce:duration-0"
					leaveFrom="opacity-100"
					leaveTo="opacity-0"
				>
					<div className="fixed inset-0 bg-black/60 backdrop-blur-sm" />
				</Transition.Child>

				<div className="fixed inset-0 overflow-y-auto">
					<div className="flex min-h-full items-center justify-center p-4">
						<Transition.Child
							as={Fragment}
							enter="ease-out duration-300 motion-reduce:duration-0"
							enterFrom="opacity-0 scale-95"
							enterTo="opacity-100 scale-100"
							leave="ease-in duration-200 motion-reduce:duration-0"
							leaveFrom="opacity-100 scale-100"
							leaveTo="opacity-0 scale-95"
						>
							<Dialog.Panel className="relative w-full max-w-md rounded-2xl border border-white/[0.08] bg-[#111827] p-6 shadow-[0_30px_60px_rgba(0,0,0,0.6)]">
								<button
									type="button"
									onClick={onClose}
									disabled={isLoading}
									className="absolute top-4 right-4 p-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/[0.05] transition-colors"
									aria-label="Close"
								>
									<X className="w-4 h-4" />
								</button>

								<div className="flex justify-center mb-4">
									<div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20">
										<Send className="w-6 h-6 text-blue-400" />
									</div>
								</div>

								<Dialog.Title className="text-lg font-semibold text-white text-center">Send invoice?</Dialog.Title>

								<p className="mt-3 text-sm text-slate-400 text-center leading-relaxed">
									An invoice for <span className="font-semibold text-slate-200">{totalLabel}</span> will be emailed to{' '}
									<span className="font-semibold text-slate-200">{clientName}</span>{' '}
									(<span className="text-slate-300">{clientEmail}</span>). Sent invoices can no longer be edited.
								</p>

								<div className="mt-6 flex gap-3">
									<button
										type="button"
										onClick={onClose}
										disabled={isLoading}
										className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-300 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] transition-colors disabled:opacity-50"
									>
										Cancel
									</button>
									<button
										type="button"
										onClick={onConfirm}
										disabled={isLoading}
										className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-xl bg-blue-600 hover:bg-blue-500 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
									>
										{isLoading && (
											<span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent motion-reduce:animate-none" />
										)}
										{isLoading ? 'Sending…' : 'Send invoice'}
									</button>
								</div>
							</Dialog.Panel>
						</Transition.Child>
					</div>
				</div>
			</Dialog>
		</Transition>
	);
}
