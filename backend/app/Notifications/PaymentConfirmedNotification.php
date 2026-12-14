<?php

namespace App\Notifications;

use App\Models\PaymentTransaction;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PaymentConfirmedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public PaymentTransaction $transaction)
    {
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $locale = $notifiable->locale ?? 'it';
        $isIt = $locale === 'it';

        return (new MailMessage)
            ->subject($isIt
                ? 'Conferma pagamento — Osteria Aurelia'
                : 'Payment Confirmation — Osteria Aurelia')
            ->view('emails.payment_confirmed', [
                'transaction' => $this->transaction,
                'user' => $notifiable,
                'locale' => $locale,
            ]);
    }
}
