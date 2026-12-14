<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $supported = ['it', 'en'];
        $locale = $request->header('X-Locale')
            ?? $request->getPreferredLanguage($supported)
            ?? $request->user()?->locale
            ?? config('app.locale', 'it');

        $locale = strtolower(substr((string) $locale, 0, 2));
        if (!in_array($locale, $supported, true)) {
            $locale = 'it';
        }

        app()->setLocale($locale);

        return $next($request);
    }
}
