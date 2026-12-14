@extends('emails.layout')

@section('content')
@if($locale === 'it')
    <h2>Reimposta la tua password</h2>
    <p>Ciao {{ $user->name }},</p>
    <p>Abbiamo ricevuto una richiesta per reimpostare la password del tuo account.</p>
    <a href="{{ $url }}" class="btn">Reimposta Password</a>
    <p>Questo link scadrà tra 60 minuti. Se non hai richiesto il reset, ignora questo messaggio.</p>
@else
    <h2>Reset your password</h2>
    <p>Hello {{ $user->name }},</p>
    <p>We received a request to reset the password for your account.</p>
    <a href="{{ $url }}" class="btn">Reset Password</a>
    <p>This link will expire in 60 minutes. If you did not request a password reset, please ignore this email.</p>
@endif
@endsection
