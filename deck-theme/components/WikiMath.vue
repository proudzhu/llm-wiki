<template>
  <div v-if="display" class="wiki-math" v-html="rendered" />
  <span v-else v-html="rendered" />
</template>
<script setup>
import { computed } from 'vue'
import katex from 'katex'
const props = defineProps({ tex: { type: String, required: true }, display: { type: Boolean, default: false } })
const rendered = computed(() => katex.renderToString(props.tex, { displayMode: props.display, throwOnError: false }))
</script>
