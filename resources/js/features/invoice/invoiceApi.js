import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

function getCookie(name) {
	if (typeof document === 'undefined') return null;
	const value = `; ${document.cookie}`;
	const parts = value.split(`; ${name}=`);
	if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
	return null;
}

export const invoiceApi = createApi({
	reducerPath: 'invoiceApi',
	baseQuery: fetchBaseQuery({
		baseUrl: '/api',
		credentials: 'include',
		prepareHeaders: (headers) => {
			headers.set('Accept', 'application/json');
			const token = getCookie('XSRF-TOKEN');
			if (token) headers.set('X-XSRF-TOKEN', token);
			return headers;
		},
	}),
	tagTypes: ['Invoice'],
	endpoints: (builder) => ({
		getInvoices: builder.query({
			query: ({ page = 1, perPage = 10, search = '' } = {}) => {
				const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
				if (search) params.append('search', search);
				return `/invoices?${params.toString()}`;
			},
			providesTags: (result) =>
				result?.data
					? [
						...result.data.map((invoice) => ({ type: 'Invoice', id: invoice.id })),
						{ type: 'Invoice', id: 'LIST' },
					]
					: [{ type: 'Invoice', id: 'LIST' }],
		}),

		getInvoice: builder.query({
			query: (id) => `/invoices/${id}`,
			providesTags: (result, error, id) => [{ type: 'Invoice', id }],
		}),

		createInvoice: builder.mutation({
			query: (body) => ({ url: '/invoices', method: 'POST', body }),
			invalidatesTags: [{ type: 'Invoice', id: 'LIST' }],
		}),

		updateInvoice: builder.mutation({
			query: ({ id, body }) => ({ url: `/invoices/${id}`, method: 'PUT', body }),
			invalidatesTags: (result, error, { id }) => [
				{ type: 'Invoice', id },
				{ type: 'Invoice', id: 'LIST' },
			],
		}),

		sendInvoice: builder.mutation({
			query: (id) => ({ url: `/invoices/${id}/send`, method: 'POST' }),
			invalidatesTags: (result, error, id) => [
				{ type: 'Invoice', id },
				{ type: 'Invoice', id: 'LIST' },
			],
		}),
	}),
});

export const {
	useGetInvoicesQuery,
	useGetInvoiceQuery,
	useCreateInvoiceMutation,
	useUpdateInvoiceMutation,
	useSendInvoiceMutation,
} = invoiceApi;
