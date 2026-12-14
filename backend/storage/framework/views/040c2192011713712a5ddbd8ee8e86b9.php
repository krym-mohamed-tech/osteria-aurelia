<?php $__env->startSection('content'); ?>
<?php $isIt = $locale === 'it'; ?>
<h2><?php echo e($isIt ? "Aggiornamento ordine #{$order->order_number}" : "Order #{$order->order_number} Update"); ?></h2>
<p><?php echo e($isIt ? "Ciao {$user->name}," : "Hello {$user->name},"); ?></p>
<p><?php echo e($isIt ? 'Lo stato del tuo ordine è stato aggiornato:' : 'Your order status has been updated:'); ?></p>
<div class="box">
    <strong><?php echo e($isIt ? 'Nuovo Stato' : 'New Status'); ?>:</strong> <?php echo e(strtoupper(str_replace('_', ' ', $toStatus))); ?>

</div>
<a href="<?php echo e($trackingUrl); ?>" class="btn"><?php echo e($isIt ? 'Visualizza Dettagli' : 'View Order Details'); ?></a>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\xampp\htdocs\osteria-aurelia\backend\resources\views/emails/order_status_changed.blade.php ENDPATH**/ ?>