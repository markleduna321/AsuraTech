<?php

namespace App\Services;

use Illuminate\Support\Facades\File;
use Inertia\Ssr\Gateway;
use Inertia\Ssr\HasHealthCheck;
use Inertia\Ssr\HttpGateway;
use Inertia\Ssr\Response;

/**
 * Serves committed SSR snapshots of the public pages so PHP-only hosting
 * returns fully rendered HTML without a running Node SSR server.
 */
class PrerenderedSsrGateway implements Gateway, HasHealthCheck
{
    public function __construct(protected HttpGateway $http) {}

    /**
     * @param  array<string, mixed>  $page
     */
    public function dispatch(array $page): ?Response
    {
        if (config('seo.prerender.capture')) {
            return $this->capture($page);
        }

        return $this->fromSnapshot($page) ?? $this->http->dispatch($page);
    }

    public function isHealthy(): bool
    {
        return $this->http->isHealthy();
    }

    /**
     * Render through the live SSR server and store the result as a snapshot.
     *
     * @param  array<string, mixed>  $page
     */
    protected function capture(array $page): ?Response
    {
        $response = $this->http->dispatch($page);

        if ($response === null) {
            return null;
        }

        File::ensureDirectoryExists(config('seo.prerender.path'));
        File::put($this->snapshotPath($page), json_encode([
            'url' => $this->path($page),
            'fingerprint' => $this->fingerprint($page),
            'head' => $response->head,
            'body' => $response->body,
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)."\n");

        return $response;
    }

    /**
     * @param  array<string, mixed>  $page
     */
    protected function fromSnapshot(array $page): ?Response
    {
        if (! config('seo.prerender.enabled')) {
            return null;
        }

        $file = $this->snapshotPath($page);

        if (! is_file($file)) {
            return null;
        }

        $snapshot = json_decode((string) file_get_contents($file), true);

        // Props or the asset build changed since the snapshot was rendered, so its markup would not hydrate cleanly.
        if (! is_array($snapshot)
            || ($snapshot['fingerprint'] ?? null) !== $this->fingerprint($page)
            || ! is_string($snapshot['head'] ?? null)
            || ! is_string($snapshot['body'] ?? null)) {
            return null;
        }

        // Swap in the current request's page object (URL, query string, etc.); the rendered markup is identical.
        $body = preg_replace_callback(
            '/data-page="[^"]*"/',
            fn () => 'data-page="'.e(json_encode($page)).'"',
            (string) $snapshot['body'],
            1,
            $count,
        );

        if ($count !== 1) {
            return null;
        }

        return new Response((string) $snapshot['head'], $body);
    }

    /**
     * Identifies the exact render inputs: the component, its props, the asset build and
     * the current year (the footer renders it, so snapshots expire each new year).
     *
     * @param  array<string, mixed>  $page
     */
    public function fingerprint(array $page): string
    {
        return hash('sha256', json_encode([
            $page['component'] ?? null,
            $page['props'] ?? null,
            $page['version'] ?? null,
            date('Y'),
        ]));
    }

    /**
     * @param  array<string, mixed>  $page
     */
    public function snapshotPath(array $page): string
    {
        $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($this->path($page))), '-');

        return config('seo.prerender.path').DIRECTORY_SEPARATOR.($slug === '' ? 'index' : $slug).'.json';
    }

    /**
     * @param  array<string, mixed>  $page
     */
    protected function path(array $page): string
    {
        return '/'.trim((string) parse_url((string) ($page['url'] ?? '/'), PHP_URL_PATH), '/');
    }
}
