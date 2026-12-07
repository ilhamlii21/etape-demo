<?php

declare(strict_types=1);

namespace App\Services;

class Sigaokmas
{
    public string $url;

    public function __construct(string $url = '')
    {
        $this->url = $url ?: (string) config('services.sigaokmas.url', 'https://sigaokmas.banyumaskab.go.id');
    }

    public function bukaSigaokmas(): string
    {
        return $this->url;
    }
}
