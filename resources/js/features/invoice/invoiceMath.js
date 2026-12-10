// Money helpers working in integer centavos to avoid floating-point drift.

export function toCents(value) {
	if (value === null || value === undefined) return 0;
	const str = String(value).trim();
	if (!/^\d+(\.\d{0,2})?$/.test(str)) return 0;
	const [whole, fraction = ''] = str.split('.');
	return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export function formatMoney(cents, currency = 'PHP') {
	const amount = (cents / 100).toLocaleString('en-PH', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
	return `${currency} ${amount}`;
}

export function totalCents(items = []) {
	return items.reduce((sum, item) => sum + toCents(item.amount), 0);
}

export function todayIso() {
	const now = new Date();
	const offset = now.getTimezoneOffset() * 60000;
	return new Date(now - offset).toISOString().slice(0, 10);
}

export function formatDate(iso) {
	if (!iso) return '';
	const [y, m, d] = iso.split('-').map(Number);
	return new Date(y, m - 1, d).toLocaleDateString('en-US', {
		month: 'long',
		day: 'numeric',
		year: 'numeric',
	});
}
