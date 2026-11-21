<?php

namespace App\Services;

use Illuminate\Http\Request;

class SeoService
{
    /**
     * Resolve the search and link-preview metadata for the current request.
     *
     * @return array<string, mixed>
     */
    public function forRequest(Request $request): array
    {
        $path = '/'.ltrim($request->path(), '/');
        $page = config("seo.pages.{$path}");
        $baseUrl = config('seo.url');
        $image = config('seo.image');

        if (! is_array($page)) {
            return [
                'indexable' => false,
                'robots' => 'noindex, nofollow',
                'title' => config('seo.site_name'),
            ];
        }

        return [
            'indexable' => true,
            'robots' => 'index, follow, max-image-preview:large',
            'title' => $page['title'],
            'description' => $page['description'],
            'canonical' => $path === '/' ? $baseUrl.'/' : $baseUrl.$path,
            'site_name' => config('seo.site_name'),
            'locale' => config('seo.locale'),
            'type' => 'website',
            'image' => $baseUrl.$image['path'],
            'image_width' => $image['width'],
            'image_height' => $image['height'],
            'image_alt' => $image['alt'],
        ];
    }
}
