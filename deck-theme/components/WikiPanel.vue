<template>
  <section class="wiki-panel">
    <h3 v-if="title">{{ title }} <a v-if="cite" class="wiki-panel-ref" :href="href"><span class="ref-num">[{{ cite }}]</span></a></h3>
    <div class="wiki-panel-body"><slot /></div>
  </section>
</template>
<script setup>
defineProps({
  title: { type: String, default: '' },
  cite: { type: [String, Number], default: '' },
  href: { type: String, default: '' },
})
</script>
