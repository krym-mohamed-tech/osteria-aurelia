@extends('emails.layout')

@section('content')
@if($locale === 'it')
    <h2>Benvenuto, {{ $user->name }}!</h2>
    <p>Siamo lieti di darti il benvenuto in <strong>Osteria Aurelia</strong>. Il tuo account è stato creato con successo.</p>
    <p>Ora puoi ordinare i nostri piatti freschi per consegna o ritiro, prenotare un tavolo e salvare i tuoi indirizzi preferiti.</p>
    <a href="{{ $menuUrl }}" class="btn">Esplora il Menu</a>
@else
    <h2>Welcome, {{ $user->name }}!</h2>
    <p>We are delighted to welcome you to <strong>Osteria Aurelia</strong>. Your account has been created successfully.</p>
    <p>You can now order our freshly prepared dishes for delivery or pickup, reserve a table, and manage your saved addresses.</p>
    <a href="{{ $menuUrl }}" class="btn">Explore the Menu</a>
@endif
@endsection
