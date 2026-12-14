@extends('emails.layout')

@section('content')
@php $isIt = $locale === 'it'; @endphp
<h2>{{ $isIt ? "Aggiornamento Prenotazione #{$reservation->reservation_code}" : "Reservation Update #{$reservation->reservation_code}" }}</h2>
<p>{{ $isIt ? "Gentile {$reservation->customer_name}," : "Dear {$reservation->customer_name}," }}</p>
<div class="box">
    <strong>{{ $isIt ? 'Stato' : 'Status' }}:</strong> {{ strtoupper($reservation->status) }}<br>
    <strong>{{ $isIt ? 'Data e Ora' : 'Date & Time' }}:</strong> {{ $reservation->reservation_date->format('d/m/Y') }} {{ $reservation->reservation_time }}<br>
    <strong>{{ $isIt ? 'Ospiti' : 'Guests' }}:</strong> {{ $reservation->guests_count }}
</div>
@if($reservation->admin_notes)
<p><strong>{{ $isIt ? 'Note del ristorante' : 'Restaurant notes' }}:</strong> {{ $reservation->admin_notes }}</p>
@endif
@endsection
