<script setup>
import { computed } from 'vue'

const props = defineProps({
  text: { type: String, default: '' },
  term: { type: String, default: '' },
})

const parts = computed(() => {
  const term = props.term.toLowerCase()
  if (!term) return [{ text: props.text, match: false }]

  const lowerText = props.text.toLowerCase()
  const result = []
  let start = 0
  let index = lowerText.indexOf(term)
  while (index !== -1) {
    if (index > start) result.push({ text: props.text.slice(start, index), match: false })
    result.push({ text: props.text.slice(index, index + term.length), match: true })
    start = index + term.length
    index = lowerText.indexOf(term, start)
  }
  if (start < props.text.length) result.push({ text: props.text.slice(start), match: false })
  return result
})
</script>

<template>
  <template v-for="(part, index) in parts" :key="index">
    <mark v-if="part.match" class="px-0">{{ part.text }}</mark>
    <template v-else>{{ part.text }}</template>
  </template>
</template>
