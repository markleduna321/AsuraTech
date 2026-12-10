import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query/react';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { chatApi } from '@/features/chat/chatApi';
import { leadApi } from '@/features/chat/leadApi';
import { certificateApi } from '@/features/certificate/certificateApi';
import { invoiceApi } from '@/features/invoice/invoiceApi';

// Base RTK Query API - extend this from `features/*` later.
export const api = createApi({
	reducerPath: 'api',
	baseQuery: fetchBaseQuery({ baseUrl: '/api', credentials: 'include' }),
	tagTypes: ['User'],
	endpoints: (builder) => ({
		getUser: builder.query({
			query: () => '/user',
			providesTags: ['User'],
		}),
	}),
});

export const { useGetUserQuery } = api;

export function createAppStore() {
	return configureStore({
		reducer: {
			[api.reducerPath]: api.reducer,
			[chatApi.reducerPath]: chatApi.reducer,
			[leadApi.reducerPath]: leadApi.reducer,
			[certificateApi.reducerPath]: certificateApi.reducer,
			[invoiceApi.reducerPath]: invoiceApi.reducer,
		},
		middleware: (getDefaultMiddleware) =>
			getDefaultMiddleware()
				.concat(api.middleware)
				.concat(chatApi.middleware)
				.concat(leadApi.middleware)
				.concat(certificateApi.middleware)
				.concat(invoiceApi.middleware),
	});
}

const store = createAppStore();

if (typeof window !== 'undefined') {
	setupListeners(store.dispatch);
}

export default store;

