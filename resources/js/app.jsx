import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import store from './store';
import { appTitle } from './appTitle';

createInertiaApp({
    title: appTitle,
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.jsx`,
            import.meta.glob('./pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        const app = (
            <Provider store={store}>
                <App {...props} />
            </Provider>
        );

        // Hydrate server-rendered markup; the plain crawlable fallback (no SSR) is simply replaced.
        const first = el.firstElementChild;
        const isServerRendered = first !== null && !first.hasAttribute('data-seo-fallback');

        if (isServerRendered) {
            hydrateRoot(el, app);
            return;
        }

        createRoot(el).render(app);
    },
    progress: {
        color: '#4B5563',
    },
});
