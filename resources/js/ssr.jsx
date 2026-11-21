import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import ReactDOMServer from 'react-dom/server';
import { Provider } from 'react-redux';
import { createAppStore } from './store';
import { appTitle } from './appTitle';

createServer((page) =>
    createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: appTitle,
        resolve: (name) =>
            resolvePageComponent(
                `./pages/${name}.jsx`,
                import.meta.glob('./pages/**/*.jsx'),
            ),
        // A fresh store per request so server renders never share state.
        setup: ({ App, props }) => (
            <Provider store={createAppStore()}>
                <App {...props} />
            </Provider>
        ),
    }),
);
