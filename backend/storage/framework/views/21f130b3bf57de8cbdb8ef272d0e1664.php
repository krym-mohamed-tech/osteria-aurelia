<?php $__env->startSection('content'); ?>
<?php $isIt = $locale === 'it'; ?>
<h2><?php echo e($isIt ? 'Conferma di Pagamento' : 'Payment Confirmation'); ?></h2>
<p><?php echo e($isIt ? "Ciao {$user->name}," : "Hello {$user->name},"); ?></p>
<p><?php echo e($isIt ? 'Il tuo pagamento è stato elaborato con successo.' : 'Your payment has been processed successfully.'); ?></p>
<div class="box">
    <strong><?php echo e($isIt ? 'Importo' : 'Amount'); ?>:</strong> &euro;<?php echo e(number_format($transaction->amount, 2)); ?><br>
    <strong><?php echo e($isIt ? 'Metodo' : 'Method'); ?>:</strong> <?php echo e(strtoupper($transaction->payment_method)); ?><br>
    <strong><?php echo e($isIt ? 'Data' : 'Date'); ?>:</strong> <?php echo e(optional($transaction->paid_at)->format('d/m/Y H:i')); ?>

</div>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\xampp\htdocs\osteria-aurelia\backend\resources\views/emails/payment_confirmed.blade.php ENDPATH**/ ?>