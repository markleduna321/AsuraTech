<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    public function test_demo_portal_and_legal_pages_render(): void
    {
        $pages = [
            '/demos' => 'demo-portal/page',
            '/privacy' => 'legal/privacy/page',
            '/terms' => 'legal/terms/page',
        ];

        foreach ($pages as $url => $component) {
            $this->get($url)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }

    public function test_indexable_pages_include_search_and_share_metadata_in_initial_html(): void
    {
        $this->app['config']->set('inertia.ssr.enabled', false);

        foreach (config('seo.pages') as $path => $seo) {
            $response = $this->get($path)->assertOk();
            $html = $response->getContent();

            $response
                ->assertSee($seo['title'])
                ->assertSee($seo['description'])
                ->assertSee('https://asuratechsolutions.com'.($path === '/' ? '/' : $path), false)
                ->assertSee('https://asuratechsolutions.com/images/asuratech-social.png', false)
                ->assertSee('name="robots" content="index, follow, max-image-preview:large"', false)
                ->assertSee('name="twitter:card" content="summary_large_image"', false);

            $this->assertSame(1, preg_match_all('/<title(?:\s|>)/', $html));
            $this->assertSame(1, preg_match_all('/name="description"/', $html));
            $this->assertSame(1, preg_match_all('/property="og:image"/', $html));
        }
    }

    public function test_indexable_pages_include_organization_json_ld_without_replacing_the_page_canonical(): void
    {
        $this->app['config']->set('inertia.ssr.enabled', false);

        $html = $this->get('/about?utm_source=test')->assertOk()->getContent();

        $this->assertSame(1, preg_match_all('/<script type="application\/ld\+json">\s*(.*?)\s*<\/script>/s', $html, $matches));

        $organization = json_decode($matches[1][0], true, 512, JSON_THROW_ON_ERROR);

        $this->assertSame('https://schema.org', $organization['@context']);
        $this->assertSame('Organization', $organization['@type']);
        $this->assertSame('asuraTECH Solutions', $organization['name']);
        $this->assertSame('https://asuratechsolutions.com/', $organization['url']);
        $this->assertSame('cv@asuratechsolutions.com', $organization['email']);
        $this->assertSame('+63 995 982 2419', $organization['telephone']);
        $this->assertSame('https://asuratechsolutions.com/about', $this->extractCanonical($html));
    }

    public function test_committed_prerendered_snapshots_serve_full_html_without_a_node_ssr_server(): void
    {
        $this->app['config']->set('inertia.ssr.enabled', false);

        foreach (config('seo.pages') as $path => $seo) {
            $html = $this->get($path.'?utm_source=test')->assertOk()->getContent();

            $this->assertStringNotContainsString('data-seo-fallback', $html, "Snapshot for {$path} is missing or stale; run `php artisan seo:prerender`.");
            $this->assertMatchesRegularExpression('/<h1[\s>]/', $html, $path);
            $this->assertStringContainsString(e(json_encode($path.'?utm_source=test')), $html, $path);
            $this->assertSame(1, preg_match_all('/data-page=/', $html));
        }
    }

    public function test_stale_or_missing_snapshots_fall_back_to_the_crawlable_metadata_page(): void
    {
        $directory = storage_path('framework/testing/prerender');
        File::deleteDirectory($directory);
        File::ensureDirectoryExists($directory);
        File::put($directory.'/about.json', json_encode([
            'fingerprint' => 'outdated',
            'head' => '<title>Stale</title>',
            'body' => '<div id="app" data-page="{}"><h1>Stale</h1></div>',
        ]));

        $this->app['config']->set('inertia.ssr.enabled', false);
        $this->app['config']->set('seo.prerender.path', $directory);

        try {
            foreach (['/about', '/terms'] as $path) {
                $this->get($path)
                    ->assertOk()
                    ->assertSee('data-seo-fallback', false)
                    ->assertDontSee('Stale');
            }
        } finally {
            File::deleteDirectory($directory);
        }
    }

    public function test_non_public_pages_are_noindex_and_omitted_from_the_sitemap(): void
    {
        $this->app['config']->set('inertia.ssr.enabled', false);

        $this->get('/login')
            ->assertOk()
            ->assertSee('name="robots" content="noindex, nofollow"', false)
            ->assertDontSee('property="og:image"', false)
            ->assertDontSee('application/ld+json', false);

        $sitemap = file_get_contents(public_path('sitemap.xml'));

        $this->assertIsString($sitemap);
        $this->assertStringNotContainsString('/login', $sitemap);
        $this->assertStringNotContainsString('/admin', $sitemap);
        $this->assertStringNotContainsString('/certificates', $sitemap);
        $this->assertStringContainsString('https://asuratechsolutions.com/solutions/automation-ai', $sitemap);
    }

    public function test_discovery_files_and_social_image_are_available_and_consistent(): void
    {
        $robots = file_get_contents(public_path('robots.txt'));
        $llms = file_get_contents(public_path('llms.txt'));
        $sitemap = file_get_contents(public_path('sitemap.xml'));

        $this->assertIsString($robots);
        $this->assertIsString($llms);
        $this->assertIsString($sitemap);
        $this->assertStringContainsString('Sitemap: https://asuratechsolutions.com/sitemap.xml', $robots);
        $this->assertStringContainsString('https://asuratechsolutions.com/solutions/custom-engineering', $llms);
        $this->assertSame(count(config('seo.pages')), preg_match_all('/<url>/', $sitemap));

        $image = file_get_contents(public_path('images/asuratech-social.png'));

        $this->assertIsString($image);
        $this->assertSame("\x89PNG\r\n\x1a\n", substr($image, 0, 8));
        $this->assertSame(1200, unpack('N', substr($image, 16, 4))[1]);
        $this->assertSame(630, unpack('N', substr($image, 20, 4))[1]);
    }

    private function extractCanonical(string $html): ?string
    {
        preg_match('/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/', $html, $matches);

        return $matches[1] ?? null;
    }
}
