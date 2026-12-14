<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\URL;

class VerifyEmailNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $locale = $notifiable->locale ?? app()->getLocale() ?? 'it';
        $isIt = $locale === 'it';

        $signedUrl = URL::temporarySignedRoute(
            'verification.verify',
            Carbon::now()->addMinutes(Config::get('auth.verification.expire', 60)),
            [
                'id' => $notifiable->getKey(),
                'hash' => sha1($notifiable->getEmailForVerification()),
            ]
        );

        // Point to frontend verification handler with signed params
        $parsed = parse_url($signedUrl);
        $frontendUrl = config('app.frontend_url').'/verify-email?verify_url='.urlencode($signedUrl);

        return (new MailMessage)
            ->subject($isIt ? 'Benvenuto a Osteria Aurelia — Verifica il tuo indirizzo email' : 'Welcome to Osteria Aurelia — Verify your email address')
            ->view('emails.verify_email', [
                'user' => $notifiable,
                'url' => $frontendUrl,
                'locale' => $locale,
            ]);
    }
}
