<template>
  <p class="wiki-ref" :id="`ref-${n}`"><a :href="resolvedHref"><span class="ref-num">[{{ n }}]</span> {{ text }}</a></p>
</template>
<script setup>
import { computed } from 'vue'
const props = defineProps({ n: { type: [String, Number], required: true }, href: { type: String, required: true }, text: { type: String, default: '' } })
const resolvedHref = computed(() => props.href)
</script>
