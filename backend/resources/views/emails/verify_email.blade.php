@extends('emails.layout')

@section('content')
@if($locale === 'it')
    <h2>Verifica il tuo indirizzo email</h2>
    <p>Ciao {{ $user->name }},</p>
    <p>Grazie per esserti registrato su Osteria Aurelia. Clicca sul pulsante qui sotto per verificare il tuo indirizzo email:</p>
    <a href="{{ $url }}" class="btn">Verifica Email</a>
    <p>Se non hai creato questo account, puoi ignorare questa email.</p>
@else
    <h2>Verify your email address</h2>
    <p>Hello {{ $user->name }},</p>
    <p>Thank you for registering with Osteria Aurelia. Please click the button below to verify your email address:</p>
    <a href="{{ $url }}" class="btn">Verify Email</a>
    <p>If you did not create an account, no further action is required.</p>
@endif
@endsection
