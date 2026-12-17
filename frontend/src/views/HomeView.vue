<template>
  <section class="hero">
    <h1>Start with a story.</h1>
    <p class="lead">
      A simple space to write ideas, arrange scenes, and plan your film.
    </p>

    <figure
      class="sketch"
      aria-label="Storyboard visual"
    >
      <svg
        viewBox="0 0 50 30"
        width="50"
        height="30"
        aria-hidden="true"
      >
        <line
          x1="0"
          y1="0"
          x2="50"
          y2="30"
        />
        <line
          x1="50"
          y1="0"
          x2="0"
          y2="30"
        />
      </svg>
      <figcaption>Storyboard visual / simple card sketch</figcaption>
    </figure>

    <RouterLink
      to="/stories/new"
      class="button primary"
    >
      Create story →
    </RouterLink>

    <p class="hint">
      Start without an account. Sign in for collections and history.
    </p>
    <p class="small">
      Free &amp; open-source · No subscription
    </p>
  </section>
</template>

<style scoped>
.hero {
  max-width: 40rem;
  margin: 10vh auto 0;
  text-align: center;
}
h1 {
  font-size: 2.5rem;
  font-weight: 500;
  margin: 0 0 1rem;
}
.lead {
  color: var(--muted);
  font-size: 1.1rem;
  margin: 0 0 1.5rem;
}
.sketch {
  max-width: 34rem;
  height: 15rem;
  margin: 0 auto 1.5rem;
  border: 1px solid var(--line);
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}
.sketch line {
  stroke: var(--line);
  stroke-width: 0.6;
}
.sketch figcaption {
  font-size: 0.8rem;
  color: var(--muted);
}
.hint {
  color: var(--muted);
  font-size: 0.9rem;
  margin: 2rem 0 1rem;
}
.small {
  font-size: 0.9rem;
}
</style>