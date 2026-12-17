<script setup lang="ts">
import { ref } from 'vue'
import AuthForm from '../components/AuthForm.vue'

const message = ref('')

function onSubmit() {
  // Accounts are not connected to the backend yet.
  // We never log or store the password in the frontend.
  message.value = 'Thanks! Accounts are not connected to the server yet.'
}
</script>

<template>
  <section class="account">
    <AuthForm @submit="onSubmit" />

    <p
      v-if="message"
      class="status"
      role="status"
    >
      {{ message }}
    </p>

    <RouterLink
      to="/stories/new"
      class="button guest"
    >
      Continue as guest →
    </RouterLink>

    <p class="small">
      Free &amp; open-source. Accounts are for history, not access to editing.
    </p>
  </section>
</template>

<style scoped>
.account {
  margin-top: 6vh;
  text-align: center;
}
.account :deep(.auth-card) {
  text-align: left;
}
.guest {
  margin-top: 1.75rem;
}
.status {
  margin: 1rem 0 0;
}
.small {
  font-size: 0.85rem;
  color: var(--muted);
  margin-top: 2rem;
}
</style>