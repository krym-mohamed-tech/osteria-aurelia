<?php $__env->startSection('content'); ?>
<?php if($locale === 'it'): ?>
    <h2>Verifica il tuo indirizzo email</h2>
    <p>Ciao <?php echo e($user->name); ?>,</p>
    <p>Grazie per esserti registrato su Osteria Aurelia. Clicca sul pulsante qui sotto per verificare il tuo indirizzo email:</p>
    <a href="<?php echo e($url); ?>" class="btn">Verifica Email</a>
    <p>Se non hai creato questo account, puoi ignorare questa email.</p>
<?php else: ?>
    <h2>Verify your email address</h2>
    <p>Hello <?php echo e($user->name); ?>,</p>
    <p>Thank you for registering with Osteria Aurelia. Please click the button below to verify your email address:</p>
    <a href="<?php echo e($url); ?>" class="btn">Verify Email</a>
    <p>If you did not create an account, no further action is required.</p>
<?php endif; ?>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\xampp\htdocs\osteria-aurelia\backend\resources\views/emails/verify_email.blade.php ENDPATH**/ ?>