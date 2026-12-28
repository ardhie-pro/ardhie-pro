<section class="card error-page">
    <h1><?= h($title) ?></h1>
    <?php if (isset($detail)): ?><p class="muted"><?= h($detail) ?></p><?php endif ?>
    <a class="button button--secondary" href="/">Kembali ke beranda <span aria-hidden="true">→</span></a>
</section>
