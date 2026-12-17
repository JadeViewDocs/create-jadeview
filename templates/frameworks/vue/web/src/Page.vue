<script setup{{VUE_LANG}}>
import Echo from "./Echo.vue";

defineProps({
  path: { type: String, required: true },
  eyebrow: { type: String, required: true },
  heading: { type: String, required: true },
  body: { type: String, required: true },
});
</script>

<template>
  <section class="page">
    <span class="kicker">{{ eyebrow }}</span>
    <h1>{{ heading }}</h1>
    <p>{{ body }}</p>
    <Echo v-if="path === '/'" />
  </section>
</template>
