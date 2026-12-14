<?php $__env->startSection('content'); ?>
<?php $isIt = $locale === 'it'; ?>
<h2><?php echo e($isIt ? "Ordine ricevuto #{$order->order_number}" : "Order received #{$order->order_number}"); ?></h2>
<p><?php echo e($isIt ? "Ciao {$user->name}, grazie per il tuo ordine!" : "Hello {$user->name}, thank you for your order!"); ?></p>

<div class="box">
    <strong><?php echo e($isIt ? 'Tipo ordine' : 'Order type'); ?>:</strong> <?php echo e(strtoupper($order->order_type)); ?><br>
    <strong><?php echo e($isIt ? 'Stato' : 'Status'); ?>:</strong> <?php echo e(strtoupper($order->status)); ?><br>
    <strong><?php echo e($isIt ? 'Pagamento' : 'Payment'); ?>:</strong> <?php echo e(strtoupper($order->payment_method)); ?> (<?php echo e(strtoupper($order->payment_status)); ?>)
</div>

<table class="items">
    <thead>
        <tr>
            <th><?php echo e($isIt ? 'Piatto' : 'Dish'); ?></th>
            <th class="num"><?php echo e($isIt ? 'Qtà' : 'Qty'); ?></th>
            <th class="num"><?php echo e($isIt ? 'Totale' : 'Total'); ?></th>
        </tr>
    </thead>
    <tbody>
        <?php $__currentLoopData = $order->items; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
        <tr>
            <td><?php echo e($isIt ? $item->product_name_it : $item->product_name_en); ?></td>
            <td class="num"><?php echo e($item->quantity); ?></td>
            <td class="num">&euro;<?php echo e(number_format($item->line_total, 2)); ?></td>
        </tr>
        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
        <tr>
            <td colspan="2"><strong><?php echo e($isIt ? 'Subtotale' : 'Subtotal'); ?></strong></td>
            <td class="num">&euro;<?php echo e(number_format($order->subtotal, 2)); ?></td>
        </tr>
        <?php if($order->delivery_fee > 0): ?>
        <tr>
            <td colspan="2"><?php echo e($isIt ? 'Consegna' : 'Delivery fee'); ?></td>
            <td class="num">&euro;<?php echo e(number_format($order->delivery_fee, 2)); ?></td>
        </tr>
        <?php endif; ?>
        <?php if($order->discount_amount > 0): ?>
        <tr>
            <td colspan="2"><?php echo e($isIt ? 'Sconto' : 'Discount'); ?> (<?php echo e($order->coupon_code); ?>)</td>
            <td class="num">-&euro;<?php echo e(number_format($order->discount_amount, 2)); ?></td>
        </tr>
        <?php endif; ?>
        <tr>
            <td colspan="2"><strong><?php echo e($isIt ? 'Totale Finale' : 'Final Total'); ?></strong></td>
            <td class="num"><strong>&euro;<?php echo e(number_format($order->total, 2)); ?></strong></td>
        </tr>
    </tbody>
</table>

<a href="<?php echo e($trackingUrl); ?>" class="btn"><?php echo e($isIt ? 'Traccia Ordine' : 'Track Order'); ?></a>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\xampp\htdocs\osteria-aurelia\backend\resources\views/emails/order_created.blade.php ENDPATH**/ ?>