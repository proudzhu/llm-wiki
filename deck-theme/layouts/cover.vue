<template>
  <div class="slidev-layout wiki-slide wiki-cover">
    <div class="wiki-content"><slot /></div>
    <footer class="wiki-page-number">{{ $slidev.nav.currentPage }} / {{ $slidev.nav.total }}</footer>
  </div>
</template>
