<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Canonical site URL
    |--------------------------------------------------------------------------
    |
    | Used for canonical links, Open Graph URLs and absolute share-image URLs.
    | Keep this pointed at production so previews and search results never
    | reference a local or staging host.
    |
    */

    'url' => rtrim(env('SEO_SITE_URL', 'https://asuratechsolutions.com'), '/'),

    'site_name' => 'asuraTECH Solutions',

    'locale' => 'en_US',

    // 1200x630 PNG used as the link-preview thumbnail on social platforms and chat apps.
    'image' => [
        'path' => '/images/asuratech-social.png',
        'width' => 1200,
        'height' => 630,
        'alt' => 'asuraTECH Solutions: one connected backbone for your business',
    ],

    /*
    |--------------------------------------------------------------------------
    | Indexable public pages
    |--------------------------------------------------------------------------
    |
    | Keyed by request path. Only paths listed here are indexable; every other
    | page (login, admin, profile, certificates) is served with "noindex".
    | Keep public/sitemap.xml and public/llms.txt in sync with this list.
    |
    */

    'pages' => [
        '/' => [
            'title' => 'asuraTECH Solutions — Web Development & Business Automation',
            'description' => 'Replace duct-taped tools with one connected backbone. asuraTECH Solutions builds custom software, CRM and AI workflows, and business automation for growing teams.',
        ],
        '/what-we-do' => [
            'title' => 'What We Do — Automate Your Business to Scale | AsuraTECH Solutions',
            'description' => 'We build automation and software around how your team actually works: tailored CRM & AI, turnkey HRIS/Gym/Clinic systems, proprietary platforms, and custom ERP engineering.',
        ],
        '/solutions/automation-ai' => [
            'title' => 'Automation & AI Solutions | AsuraTECH Solutions',
            'description' => 'Explore tailored CRM and sales pipelines, practical AI integrations, and custom tool syncing built around your workflow.',
        ],
        '/solutions/custom-engineering' => [
            'title' => 'Custom Engineering Solutions | AsuraTECH Solutions',
            'description' => 'Explore custom ERP and operational systems, lightweight CRM architecture, and full-stack web apps built around your workflows.',
        ],
        '/solutions/apps-modernization-it' => [
            'title' => 'Apps, Modernization & IT | AsuraTECH Solutions',
            'description' => 'Explore mobile and cross-platform apps, legacy modernization, and IT consultancy with secure network architecture.',
        ],
        '/products/timesync' => [
            'title' => 'TimeSync — Online Time Keeping & Payroll System | AsuraTECH Solutions',
            'description' => 'TimeSync is the smart time-keeping and payroll platform for modern work-from-home teams: attendance flows straight into payroll, with no spreadsheets and no guesswork.',
        ],
        '/products/gymasura' => [
            'title' => 'GymAsura — Gym Management System | AsuraTECH Solutions',
            'description' => 'GymAsura is the all-in-one gym management platform for modern fitness businesses: recurring memberships, class booking with live capacity, and check-in tracking.',
        ],
        '/demos' => [
            'title' => 'Demo Portal — AsuraTECH Solutions',
            'description' => 'Test drive our software. HRIS & payroll, gym and clinic management systems in one place, with live demos that open instantly and need no sales call.',
        ],
        '/about' => [
            'title' => 'About Us | AsuraTECH Solutions',
            'description' => 'AsuraTECH Solutions builds connected systems for growing businesses: lead generation, automation, operations and hosting from one team.',
        ],
        '/privacy' => [
            'title' => 'Privacy Policy — AsuraTECH Solutions',
            'description' => 'What asuraTECH Solutions collects when you use this website, why we collect it, and the choices you have.',
        ],
        '/terms' => [
            'title' => 'Terms of Use — AsuraTECH Solutions',
            'description' => 'The ground rules for using the asuraTECH Solutions website, its live demos and the chat assistant.',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Static prerendering
    |--------------------------------------------------------------------------
    |
    | Snapshots of the public pages are generated locally with
    | `php artisan seo:prerender` (part of `npm run build`) and committed, so
    | PHP-only hosting can serve fully rendered HTML without a Node process.
    | A snapshot is only used when the page props, asset build and year match
    | the ones it was rendered from; otherwise the crawlable fallback is served.
    |
    */

    'prerender' => [
        'enabled' => (bool) env('SEO_PRERENDER_ENABLED', true),
        'path' => resource_path('prerender'),
        // Set only by `seo:prerender` at runtime: render through the live SSR server and write snapshots.
        'capture' => false,
    ],

];
