<?php

namespace Tests\Feature;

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

    public function test_non_public_pages_are_noindex_and_omitted_from_the_sitemap(): void
    {
        $this->app['config']->set('inertia.ssr.enabled', false);

        $this->get('/login')
            ->assertOk()
            ->assertSee('name="robots" content="noindex, nofollow"', false)
            ->assertDontSee('property="og:image"', false);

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
}
