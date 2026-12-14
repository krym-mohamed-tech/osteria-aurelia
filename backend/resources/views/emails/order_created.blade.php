@extends('emails.layout')

@section('content')
@php $isIt = $locale === 'it'; @endphp
<h2>{{ $isIt ? "Ordine ricevuto #{$order->order_number}" : "Order received #{$order->order_number}" }}</h2>
<p>{{ $isIt ? "Ciao {$user->name}, grazie per il tuo ordine!" : "Hello {$user->name}, thank you for your order!" }}</p>

<div class="box">
    <strong>{{ $isIt ? 'Tipo ordine' : 'Order type' }}:</strong> {{ strtoupper($order->order_type) }}<br>
    <strong>{{ $isIt ? 'Stato' : 'Status' }}:</strong> {{ strtoupper($order->status) }}<br>
    <strong>{{ $isIt ? 'Pagamento' : 'Payment' }}:</strong> {{ strtoupper($order->payment_method) }} ({{ strtoupper($order->payment_status) }})
</div>

<table class="items">
    <thead>
        <tr>
            <th>{{ $isIt ? 'Piatto' : 'Dish' }}</th>
            <th class="num">{{ $isIt ? 'Qtà' : 'Qty' }}</th>
            <th class="num">{{ $isIt ? 'Totale' : 'Total' }}</th>
        </tr>
    </thead>
    <tbody>
        @foreach($order->items as $item)
        <tr>
            <td>{{ $isIt ? $item->product_name_it : $item->product_name_en }}</td>
            <td class="num">{{ $item->quantity }}</td>
            <td class="num">&euro;{{ number_format($item->line_total, 2) }}</td>
        </tr>
        @endforeach
        <tr>
            <td colspan="2"><strong>{{ $isIt ? 'Subtotale' : 'Subtotal' }}</strong></td>
            <td class="num">&euro;{{ number_format($order->subtotal, 2) }}</td>
        </tr>
        @if($order->delivery_fee > 0)
        <tr>
            <td colspan="2">{{ $isIt ? 'Consegna' : 'Delivery fee' }}</td>
            <td class="num">&euro;{{ number_format($order->delivery_fee, 2) }}</td>
        </tr>
        @endif
        @if($order->discount_amount > 0)
        <tr>
            <td colspan="2">{{ $isIt ? 'Sconto' : 'Discount' }} ({{ $order->coupon_code }})</td>
            <td class="num">-&euro;{{ number_format($order->discount_amount, 2) }}</td>
        </tr>
        @endif
        <tr>
            <td colspan="2"><strong>{{ $isIt ? 'Totale Finale' : 'Final Total' }}</strong></td>
            <td class="num"><strong>&euro;{{ number_format($order->total, 2) }}</strong></td>
        </tr>
    </tbody>
</table>

<a href="{{ $trackingUrl }}" class="btn">{{ $isIt ? 'Traccia Ordine' : 'Track Order' }}</a>
@endsection
