<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrderCreatedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public Order $order)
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
        $this->order->loadMissing('items');

        return (new MailMessage)
            ->subject($isIt
                ? "Ordine #{$this->order->order_number} ricevuto — Osteria Aurelia"
                : "Order #{$this->order->order_number} received — Osteria Aurelia")
            ->view('emails.order_created', [
                'order' => $this->order,
                'user' => $notifiable,
                'locale' => $locale,
                'trackingUrl' => config('app.frontend_url')."/track-order?number={$this->order->order_number}",
            ]);
    }
}
