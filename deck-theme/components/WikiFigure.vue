<template>
  <figure class="wiki-figure" :class="{ 'wiki-figure-wide': wide }">
    <img :src="resolvedSrc" :alt="alt">
    <figcaption><a v-if="cite" class="wiki-figure-ref" :href="sourceHref"><span class="ref-num">[{{ cite }}]</span> {{ caption }}</a><template v-else>{{ caption }}</template></figcaption>
  </figure>
</template>
<script setup>
import { computed } from 'vue'
const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, required: true },
  caption: { type: String, default: '' },
  cite: { type: [String, Number], default: '' },
  href: { type: String, required: true },
  wide: { type: Boolean, default: false },
})
const resolvedSrc = computed(() => props.src)
const sourceHref = computed(() => props.href)
</script>
