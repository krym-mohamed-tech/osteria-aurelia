<?php $__env->startSection('content'); ?>
<?php if($locale === 'it'): ?>
    <h2>Benvenuto, <?php echo e($user->name); ?>!</h2>
    <p>Siamo lieti di darti il benvenuto in <strong>Osteria Aurelia</strong>. Il tuo account è stato creato con successo.</p>
    <p>Ora puoi ordinare i nostri piatti freschi per consegna o ritiro, prenotare un tavolo e salvare i tuoi indirizzi preferiti.</p>
    <a href="<?php echo e($menuUrl); ?>" class="btn">Esplora il Menu</a>
<?php else: ?>
    <h2>Welcome, <?php echo e($user->name); ?>!</h2>
    <p>We are delighted to welcome you to <strong>Osteria Aurelia</strong>. Your account has been created successfully.</p>
    <p>You can now order our freshly prepared dishes for delivery or pickup, reserve a table, and manage your saved addresses.</p>
    <a href="<?php echo e($menuUrl); ?>" class="btn">Explore the Menu</a>
<?php endif; ?>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('emails.layout', array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH C:\xampp\htdocs\osteria-aurelia\backend\resources\views/emails/welcome.blade.php ENDPATH**/ ?>