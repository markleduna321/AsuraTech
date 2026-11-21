<?php

namespace App\Console\Commands;

use App\Services\PrerenderedSsrGateway;
use Illuminate\Console\Command;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Ssr\BundleDetector;
use Symfony\Component\Process\Process;
use Throwable;

class PrerenderPublicPages extends Command
{
    protected $signature = 'seo:prerender';

    protected $description = 'Render the public pages with the Inertia SSR bundle and store snapshots that PHP can serve without Node';

    public function handle(Kernel $kernel): int
    {
        $bundle = (new BundleDetector)->detect();

        if ($bundle === null) {
            $this->error('Inertia SSR bundle not found. Run `npm run build` first.');

            return self::FAILURE;
        }

        config([
            'inertia.ssr.enabled' => true,
            'seo.prerender.capture' => true,
            // Anonymous renders only; never touch the real session store.
            'session.driver' => 'array',
        ]);

        $server = $this->startSsrServer($bundle);

        if ($server === false) {
            return self::FAILURE;
        }

        $directory = config('seo.prerender.path');
        $failed = [];

        try {
            File::ensureDirectoryExists($directory);
            File::delete(File::glob($directory.DIRECTORY_SEPARATOR.'*.json'));

            $gateway = app(PrerenderedSsrGateway::class);

            foreach (array_keys(config('seo.pages')) as $path) {
                $request = Request::create($path, 'GET');
                $response = $kernel->handle($request);
                $kernel->terminate($request, $response);

                if ($response->getStatusCode() !== 200 || ! is_file($gateway->snapshotPath(['url' => $path]))) {
                    $failed[] = $path;
                    $this->error("  x {$path} (HTTP {$response->getStatusCode()})");

                    continue;
                }

                $this->line("  ok {$path}");
            }
        } finally {
            $server->stop();
        }

        if ($failed !== []) {
            $this->error(count($failed).' page(s) could not be prerendered.');

            return self::FAILURE;
        }

        $this->info('Prerendered '.count(config('seo.pages')).' pages into '.$directory.'.');

        return self::SUCCESS;
    }

    /**
     * Start the freshly built SSR bundle; an already-running server may serve an older bundle, so it is refused.
     */
    protected function startSsrServer(string $bundle): Process|false
    {
        $gateway = app(PrerenderedSsrGateway::class);

        if ($gateway->isHealthy()) {
            $this->error('An Inertia SSR server is already running. Stop it (`php artisan inertia:stop-ssr`) so the current bundle is used.');

            return false;
        }

        $process = new Process(['node', $bundle], base_path());
        $process->setTimeout(null);

        try {
            $process->start();
        } catch (Throwable $e) {
            $this->error('Could not start Node.js: '.$e->getMessage());

            return false;
        }

        for ($attempt = 0; $attempt < 100; $attempt++) {
            if (! $process->isRunning()) {
                break;
            }

            if ($gateway->isHealthy()) {
                return $process;
            }

            usleep(100_000);
        }

        $process->stop();
        $this->error('The Inertia SSR server did not start: '.trim($process->getErrorOutput()));

        return false;
    }
}
