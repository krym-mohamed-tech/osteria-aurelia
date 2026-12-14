<?php

namespace App\Notifications;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ReservationCreatedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Reservation $reservation, public string $locale = 'it')
    {
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $locale = $notifiable->locale ?? $this->locale ?? 'it';
        $isIt = $locale === 'it';

        return (new MailMessage)
            ->subject($isIt
                ? "Richiesta prenotazione #{$this->reservation->reservation_code} — Osteria Aurelia"
                : "Reservation request #{$this->reservation->reservation_code} — Osteria Aurelia")
            ->view('emails.reservation_created', [
                'reservation' => $this->reservation,
                'locale' => $locale,
            ]);
    }
}
