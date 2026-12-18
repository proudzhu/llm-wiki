<template>
  <div class="slidev-layout wiki-slide">
    <header v-if="$frontmatter.kicker" class="wiki-kicker">{{ $frontmatter.kicker }}</header>
    <div class="wiki-content"><slot /></div>
    <footer class="wiki-page-number">{{ $slidev.nav.currentPage }} / {{ $slidev.nav.total }}</footer>
  </div>
</template>
<script setup>
import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { useNav } from '@slidev/client'

const { currentRoute: route } = useNav()
let highlightTimer
function revealReference() {
  clearTimeout(highlightTimer)
  document.querySelector('.wiki-ref-active')?.classList.remove('wiki-ref-active')
  const id = String(route.value.query.ref || '')
  if (!/^\d+$/.test(id)) return
  nextTick(() => {
    const target = document.getElementById(`ref-${id}`)
    if (!target) return
    target.scrollIntoView({ block: 'center' })
    target.classList.add('wiki-ref-active')
    highlightTimer = setTimeout(() => target.classList.remove('wiki-ref-active'), 2400)
  })
}
onMounted(revealReference)
watch(() => route.value.fullPath, revealReference)
onBeforeUnmount(() => {
  clearTimeout(highlightTimer)
  document.querySelector('.wiki-ref-active')?.classList.remove('wiki-ref-active')
})
</script>
