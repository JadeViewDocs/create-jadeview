<script setup{{VUE_LANG}}>
import { RouterLink, RouterView } from "vue-router";
import pages from "./routes.json";
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true"></span>{{PROJECT}}
      </div>
      <nav aria-label="Pages">
        <RouterLink v-for="page in pages" :key="page.path" :to="page.path">
          {{ page.label }}
        </RouterLink>
      </nav>
    </aside>
    <main class="content">
      <RouterView />
    </main>
  </div>
</template>
