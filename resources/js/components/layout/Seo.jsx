import { Head, usePage } from '@inertiajs/react';

// Renders the server-provided `seo` prop (see app/Services/SeoService.php). The head-key values
// match the `inertia` keys emitted by resources/views/app.blade.php so tags are replaced, never duplicated.
export default function Seo() {
    const { seo } = usePage().props;

    if (!seo?.indexable) return null;

    return (
        <Head>
            <title>{seo.title}</title>
            <meta head-key="description" name="description" content={seo.description} />
            <link head-key="canonical" rel="canonical" href={seo.canonical} />
            <meta head-key="og:type" property="og:type" content={seo.type} />
            <meta head-key="og:site_name" property="og:site_name" content={seo.site_name} />
            <meta head-key="og:locale" property="og:locale" content={seo.locale} />
            <meta head-key="og:title" property="og:title" content={seo.title} />
            <meta head-key="og:description" property="og:description" content={seo.description} />
            <meta head-key="og:url" property="og:url" content={seo.canonical} />
            <meta head-key="og:image" property="og:image" content={seo.image} />
            <meta head-key="og:image:secure_url" property="og:image:secure_url" content={seo.image} />
            <meta head-key="og:image:type" property="og:image:type" content="image/png" />
            <meta head-key="og:image:width" property="og:image:width" content={String(seo.image_width)} />
            <meta head-key="og:image:height" property="og:image:height" content={String(seo.image_height)} />
            <meta head-key="og:image:alt" property="og:image:alt" content={seo.image_alt} />
            <meta head-key="twitter:card" name="twitter:card" content="summary_large_image" />
            <meta head-key="twitter:title" name="twitter:title" content={seo.title} />
            <meta head-key="twitter:description" name="twitter:description" content={seo.description} />
            <meta head-key="twitter:image" name="twitter:image" content={seo.image} />
            <meta head-key="twitter:image:alt" name="twitter:image:alt" content={seo.image_alt} />
        </Head>
    );
}
