<template>
  <section class="placeholder">
    <h1>New story</h1>
    <p>The story editor comes in a next sprint.</p>
    <RouterLink to="/">
      ← Back to home
    </RouterLink>
  </section>
</template>

<style scoped>
.placeholder {
  max-width: 34rem;
  margin: 10vh auto 0;
  text-align: center;
}
h1 { font-weight: 500; }
a { color: var(--ink); }
</style>