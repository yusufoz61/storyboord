<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const tagline = computed(() => route.meta.tagline ?? '')
</script>

<template>
  <header class="app-header">
    <RouterLink
      to="/"
      class="brand"
    >
      Storyboard
    </RouterLink>
    <span
      class="tagline"
      data-testid="tagline"
    >{{ tagline }}</span>
    <RouterLink
      to="/account"
      class="account-link"
    >
      Sign in / Create account
    </RouterLink>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  gap: 8rem;
  padding: 1.25rem 1.75rem;
  border-bottom: 1px solid var(--line);
}
.brand {
  font-size: 1.35rem;
  font-weight: 600;
  color: var(--ink);
  text-decoration: none;
}
.tagline {
  font-size: 0.9rem;
  color: var(--muted);
}
.account-link {
  margin-left: auto;
  color: var(--ink);
  text-decoration: none;
}
.account-link:hover,
.brand:hover {
  text-decoration: underline;
}
@media (max-width: 720px) {
  .app-header { gap: 1rem; flex-wrap: wrap; }
  .tagline { display: none; }
}
</style>