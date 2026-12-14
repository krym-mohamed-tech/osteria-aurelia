@extends('emails.layout')

@section('content')
@php $isIt = $locale === 'it'; @endphp
<h2>{{ $isIt ? "Richiesta Prenotazione #{$reservation->reservation_code}" : "Reservation Request #{$reservation->reservation_code}" }}</h2>
<p>{{ $isIt ? "Gentile {$reservation->customer_name}," : "Dear {$reservation->customer_name}," }}</p>
<p>{{ $isIt ? 'Abbiamo ricevuto la tua richiesta di prenotazione.' : 'We have received your table reservation request.' }}</p>
<div class="box">
    <strong>{{ $isIt ? 'Data' : 'Date' }}:</strong> {{ $reservation->reservation_date->format('d/m/Y') }}<br>
    <strong>{{ $isIt ? 'Ora' : 'Time' }}:</strong> {{ $reservation->reservation_time }}<br>
    <strong>{{ $isIt ? 'Ospiti' : 'Guests' }}:</strong> {{ $reservation->guests_count }}<br>
    <strong>{{ $isIt ? 'Deposito' : 'Deposit' }}:</strong> &euro;{{ number_format($reservation->deposit_amount, 2) }} ({{ strtoupper($reservation->deposit_status) }})
</div>
@endsection
