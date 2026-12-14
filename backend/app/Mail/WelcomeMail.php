<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WelcomeMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public User $user)
    {
    }

    public function envelope(): Envelope
    {
        $isIt = ($this->user->locale ?? 'it') === 'it';
        return new Envelope(
            subject: $isIt
                ? 'Benvenuto in Osteria Aurelia!'
                : 'Welcome to Osteria Aurelia!',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.welcome',
            with: [
                'user' => $this->user,
                'locale' => $this->user->locale ?? 'it',
                'menuUrl' => config('app.frontend_url').'/menu',
            ],
        );
    }
}
