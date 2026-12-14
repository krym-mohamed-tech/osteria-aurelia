@extends('emails.layout')

@section('content')
@php $isIt = $locale === 'it'; @endphp
<h2>{{ $isIt ? "Aggiornamento ordine #{$order->order_number}" : "Order #{$order->order_number} Update" }}</h2>
<p>{{ $isIt ? "Ciao {$user->name}," : "Hello {$user->name}," }}</p>
<p>{{ $isIt ? 'Lo stato del tuo ordine è stato aggiornato:' : 'Your order status has been updated:' }}</p>
<div class="box">
    <strong>{{ $isIt ? 'Nuovo Stato' : 'New Status' }}:</strong> {{ strtoupper(str_replace('_', ' ', $toStatus)) }}
</div>
<a href="{{ $trackingUrl }}" class="btn">{{ $isIt ? 'Visualizza Dettagli' : 'View Order Details' }}</a>
@endsection
