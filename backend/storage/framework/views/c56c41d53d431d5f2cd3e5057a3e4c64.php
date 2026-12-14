<!DOCTYPE html>
<html lang="<?php echo e($locale ?? 'it'); ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { margin: 0; padding: 0; background-color: #FAF6F0; font-family: 'Georgia', serif; color: #1C1410; }
        .wrapper { max-width: 600px; margin: 28px auto; background: #FFFFFF; border: 1px solid #EAE0D5; border-radius: 8px; overflow: hidden; }
        .header { background-color: #1C1410; color: #FAF6F0; padding: 28px 32px; text-align: center; }
        .header h1 { margin: 0; font-size: 26px; letter-spacing: 2px; color: #C9933B; font-weight: 600; }
        .header p { margin: 6px 0 0; font-size: 12px; letter-spacing: 1.5px; text-transform: uppercase; color: #D8CFC4; }
        .content { padding: 32px; font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #2F2621; }
        .btn { display: inline-block; background-color: #B85D3B; color: #FFFFFF !important; text-decoration: none; padding: 12px 26px; border-radius: 6px; font-weight: 600; margin: 16px 0; }
        .box { background-color: #FAF6F0; border-left: 3px solid #C9933B; padding: 14px 18px; margin: 18px 0; border-radius: 4px; }
        .footer { background-color: #F4EDE4; padding: 20px 32px; text-align: center; font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 12px; color: #6E6259; }
        table.items { width: 100%; border-collapse: collapse; margin: 16px 0; }
        table.items th, table.items td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #EAE0D5; font-size: 14px; }
        table.items td.num, table.items th.num { text-align: right; }
    </style>
</head>
<body>
    <div class="wrapper">
        <div class="header">
            <h1>OSTERIA AURELIA</h1>
            <p><?php echo e(($locale ?? 'it') === 'it' ? 'Cucina Italiana Contemporanea' : 'Contemporary Italian Cuisine'); ?></p>
        </div>
        <div class="content">
            <?php echo $__env->yieldContent('content'); ?>
        </div>
        <div class="footer">
            <p>Osteria Aurelia &bull; Via Margutta 48, 00187 Roma, Italia</p>
            <p>&copy; <?php echo e(date('Y')); ?> Osteria Aurelia. <?php echo e(($locale ?? 'it') === 'it' ? 'Tutti i diritti riservati.' : 'All rights reserved.'); ?></p>
        </div>
    </div>
</body>
</html>
<?php /**PATH C:\xampp\htdocs\osteria-aurelia\backend\resources\views/emails/layout.blade.php ENDPATH**/ ?>