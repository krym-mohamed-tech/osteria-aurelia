@extends('emails.layout')

@section('content')
@php $isIt = $locale === 'it'; @endphp
<h2>{{ $isIt ? 'Conferma di Pagamento' : 'Payment Confirmation' }}</h2>
<p>{{ $isIt ? "Ciao {$user->name}," : "Hello {$user->name}," }}</p>
<p>{{ $isIt ? 'Il tuo pagamento è stato elaborato con successo.' : 'Your payment has been processed successfully.' }}</p>
<div class="box">
    <strong>{{ $isIt ? 'Importo' : 'Amount' }}:</strong> &euro;{{ number_format($transaction->amount, 2) }}<br>
    <strong>{{ $isIt ? 'Metodo' : 'Method' }}:</strong> {{ strtoupper($transaction->payment_method) }}<br>
    <strong>{{ $isIt ? 'Data' : 'Date' }}:</strong> {{ optional($transaction->paid_at)->format('d/m/Y H:i') }}
</div>
@endsection
