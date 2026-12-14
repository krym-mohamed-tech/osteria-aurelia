<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrderStatusChangedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public Order $order,
        public ?string $fromStatus,
        public string $toStatus
    ) {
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
                ? "Aggiornamento ordine #{$this->order->order_number} — Osteria Aurelia"
                : "Order #{$this->order->order_number} update — Osteria Aurelia")
            ->view('emails.order_status_changed', [
                'order' => $this->order,
                'user' => $notifiable,
                'fromStatus' => $this->fromStatus,
                'toStatus' => $this->toStatus,
                'locale' => $locale,
                'trackingUrl' => config('app.frontend_url')."/track-order?number={$this->order->order_number}",
            ]);
    }
}
