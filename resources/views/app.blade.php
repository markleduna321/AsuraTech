<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @php
            $seo = $page['props']['seo'] ?? ['indexable' => false, 'robots' => 'noindex, nofollow', 'title' => config('app.name')];
            // Server-render only public marketing pages; auth/admin pages stay client-rendered.
            $ssr = $seo['indexable'] ? app(\Inertia\Ssr\Gateway::class)->dispatch($page) : null;
            $organization = [
                '@context' => 'https://schema.org',
                '@type' => 'Organization',
                'name' => config('seo.site_name'),
                'url' => rtrim(config('seo.url'), '/').'/',
                'description' => 'Philippine software and automation company building custom business systems, practical AI workflows, and industry software.',
                'email' => 'cv@asuratechsolutions.com',
                'telephone' => '+63 995 982 2419',
                'areaServed' => [
                    '@type' => 'Country',
                    'name' => 'Philippines',
                ],
            ];
        @endphp

        <meta name="robots" content="{{ $seo['robots'] }}">

        @if ($seo['indexable'])
            <script type="application/ld+json">{!! json_encode($organization, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT) !!}</script>
        @endif

        @if ($ssr)
            {!! $ssr->head !!}
        @elseif ($seo['indexable'])
            {{-- Same keys as resources/js/components/layout/Seo.jsx so the client head manager replaces, not duplicates, these tags. --}}
            <title inertia>{{ $seo['title'] }}</title>
            <meta inertia="description" name="description" content="{{ $seo['description'] }}">
            <link inertia="canonical" rel="canonical" href="{{ $seo['canonical'] }}">
            <meta inertia="og:type" property="og:type" content="{{ $seo['type'] }}">
            <meta inertia="og:site_name" property="og:site_name" content="{{ $seo['site_name'] }}">
            <meta inertia="og:locale" property="og:locale" content="{{ $seo['locale'] }}">
            <meta inertia="og:title" property="og:title" content="{{ $seo['title'] }}">
            <meta inertia="og:description" property="og:description" content="{{ $seo['description'] }}">
            <meta inertia="og:url" property="og:url" content="{{ $seo['canonical'] }}">
            <meta inertia="og:image" property="og:image" content="{{ $seo['image'] }}">
            <meta inertia="og:image:secure_url" property="og:image:secure_url" content="{{ $seo['image'] }}">
            <meta inertia="og:image:type" property="og:image:type" content="image/png">
            <meta inertia="og:image:width" property="og:image:width" content="{{ $seo['image_width'] }}">
            <meta inertia="og:image:height" property="og:image:height" content="{{ $seo['image_height'] }}">
            <meta inertia="og:image:alt" property="og:image:alt" content="{{ $seo['image_alt'] }}">
            <meta inertia="twitter:card" name="twitter:card" content="summary_large_image">
            <meta inertia="twitter:title" name="twitter:title" content="{{ $seo['title'] }}">
            <meta inertia="twitter:description" name="twitter:description" content="{{ $seo['description'] }}">
            <meta inertia="twitter:image" name="twitter:image" content="{{ $seo['image'] }}">
            <meta inertia="twitter:image:alt" name="twitter:image:alt" content="{{ $seo['image_alt'] }}">
        @else
            <title inertia>{{ $seo['title'] ?? config('app.name', 'asuraTECH Solutions') }}</title>
        @endif

        <!-- Favicon -->
        <link rel="icon" type="image/x-icon" href="/favicon.ico">
        <link rel="shortcut icon" href="/favicon.ico">
        <link rel="apple-touch-icon" href="/images/logo-transparent.png">
        <meta name="theme-color" content="#2b024a">

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/pages/{$page['component']}.jsx"])
    </head>
    <body class="font-sans antialiased">
        @if ($ssr)
            {!! $ssr->body !!}
        @else
            <div id="app" data-page="{{ json_encode($page) }}">
                @if ($seo['indexable'])
                    {{-- Crawlable fallback when the SSR service is not running; React replaces it on boot. --}}
                    <div data-seo-fallback class="min-h-screen bg-black px-6 py-16 text-[#f7f7f7]">
                        <div class="mx-auto max-w-3xl">
                            <p class="text-sm font-semibold uppercase tracking-[0.2em] text-[#93879c]">{{ $seo['site_name'] }}</p>
                            <h1 class="mt-4 text-3xl font-semibold sm:text-4xl">{{ $seo['title'] }}</h1>
                            <p class="mt-4 text-lg text-[#93879c]">{{ $seo['description'] }}</p>
                            <nav aria-label="Site pages" class="mt-10">
                                <ul class="space-y-2">
                                    @foreach (config('seo.pages') as $path => $link)
                                        <li><a href="{{ $path }}" class="underline underline-offset-4">{{ $link['title'] }}</a></li>
                                    @endforeach
                                </ul>
                            </nav>
                        </div>
                    </div>
                @endif
            </div>
        @endif
    </body>
</html>
