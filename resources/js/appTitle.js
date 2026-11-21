const appName = import.meta.env.VITE_APP_NAME || 'asuraTECH Solutions';

// Page titles that already carry the brand (e.g. SEO titles from config/seo.php) are used as-is.
export function appTitle(title) {
    if (!title) return appName;

    return /asuratech/i.test(title) ? title : `${title} - ${appName}`;
}
