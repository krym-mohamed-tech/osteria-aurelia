<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ResetPasswordNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $token)
    {
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $locale = $notifiable->locale ?? app()->getLocale() ?? 'it';
        $isIt = $locale === 'it';
        $url = config('app.frontend_url')."/reset-password?token={$this->token}&email=".urlencode($notifiable->email);

        return (new MailMessage)
            ->subject($isIt ? 'Reimposta la tua password — Osteria Aurelia' : 'Reset your password — Osteria Aurelia')
            ->view('emails.reset_password', [
                'user' => $notifiable,
                'url' => $url,
                'locale' => $locale,
            ]);
    }
}
