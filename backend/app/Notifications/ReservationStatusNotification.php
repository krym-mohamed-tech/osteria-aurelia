<?php

namespace App\Notifications;

use App\Models\Reservation;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ReservationStatusNotification extends Notification implements ShouldQueue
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

        $subject = match ($this->reservation->status) {
            'confirmed' => $isIt
                ? "Prenotazione confermata #{$this->reservation->reservation_code} — Osteria Aurelia"
                : "Reservation confirmed #{$this->reservation->reservation_code} — Osteria Aurelia",
            'cancelled', 'rejected' => $isIt
                ? "Prenotazione annullata #{$this->reservation->reservation_code} — Osteria Aurelia"
                : "Reservation cancelled #{$this->reservation->reservation_code} — Osteria Aurelia",
            default => $isIt
                ? "Aggiornamento prenotazione #{$this->reservation->reservation_code} — Osteria Aurelia"
                : "Reservation update #{$this->reservation->reservation_code} — Osteria Aurelia",
        };

        return (new MailMessage)
            ->subject($subject)
            ->view('emails.reservation_status', [
                'reservation' => $this->reservation,
                'locale' => $locale,
            ]);
    }
}
