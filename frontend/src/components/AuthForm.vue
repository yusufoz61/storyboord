<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  hasErrors,
  validateAuthForm,
  type AuthErrors,
  type AuthMode,
  type AuthValues,
} from '../auth/validation'

const emit = defineEmits<{
  submit: [payload: { mode: AuthMode } & AuthValues]
}>()

const mode = ref<AuthMode>('create')
const values = reactive<AuthValues>({ name: '', email: '', password: '' })
const errors = ref<AuthErrors>({})

const isCreate = computed(() => mode.value === 'create')

function switchMode(next: AuthMode) {
  mode.value = next
  errors.value = {}
}

function onSubmit() {
  errors.value = validateAuthForm(mode.value, values)
  if (hasErrors(errors.value)) return

  emit('submit', {
    mode: mode.value,
    name: isCreate.value ? values.name.trim() : '',
    email: values.email.trim(),
    password: values.password,
  })
}
</script>

<template>
  <form
    class="auth-card"
    novalidate
    @submit.prevent="onSubmit"
  >
    <h1>Your stories, in one place.</h1>
    <p class="intro">
      Create an account to view Collections and previous stories.
      You don't need one to create or edit a story.
    </p>

    <div
      class="mode-switch"
      role="group"
      aria-label="Choose create account or sign in"
    >
      <button
        type="button"
        class="button"
        :aria-pressed="isCreate"
        data-testid="mode-create"
        @click="switchMode('create')"
      >
        Create account
      </button>
      <button
        type="button"
        class="button"
        :aria-pressed="!isCreate"
        data-testid="mode-signin"
        @click="switchMode('signin')"
      >
        Sign in
      </button>
    </div>

    <div
      v-if="isCreate"
      class="field"
    >
      <label for="name">Name</label>
      <input
        id="name"
        v-model="values.name"
        type="text"
        autocomplete="name"
        placeholder="Your name"
        :aria-invalid="!!errors.name"
        aria-describedby="name-error"
      >
      <p
        v-if="errors.name"
        id="name-error"
        class="error"
        role="alert"
      >
        {{ errors.name }}
      </p>
    </div>

    <div class="field">
      <label for="email">Email</label>
      <input
        id="email"
        v-model="values.email"
        type="email"
        autocomplete="email"
        placeholder="you@example.com"
        :aria-invalid="!!errors.email"
        aria-describedby="email-error"
      >
      <p
        v-if="errors.email"
        id="email-error"
        class="error"
        role="alert"
      >
        {{ errors.email }}
      </p>
    </div>

    <div class="field">
      <label for="password">Password</label>
      <input
        id="password"
        v-model="values.password"
        type="password"
        :autocomplete="isCreate ? 'new-password' : 'current-password'"
        :placeholder="isCreate ? 'Create a password' : 'Your password'"
        :aria-invalid="!!errors.password"
        aria-describedby="password-error"
      >
      <p
        v-if="errors.password"
        id="password-error"
        class="error"
        role="alert"
      >
        {{ errors.password }}
      </p>
    </div>

    <button
      type="submit"
      class="button primary"
    >
      {{ isCreate ? 'Create account →' : 'Sign in →' }}
    </button>

    <p class="note">
      <template v-if="isCreate">
        Already have an account? Sign in with email and password.
      </template>
      <template v-else>
        No account yet? Creating one is optional.
      </template>
    </p>
  </form>
</template>

<style scoped>
.auth-card {
  max-width: 29rem;
  margin: 0 auto;
  padding: 2rem 2.25rem;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 6px;
}
h1 {
  font-size: 1.9rem;
  font-weight: 400;
  margin: 0 0 1.25rem;
}
.intro {
  color: var(--muted);
  line-height: 1.6;
  margin: 0 0 1.5rem;
}
.mode-switch {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1.75rem;
}
.field {
  margin-bottom: 1.25rem;
}
label {
  display: block;
  font-size: 0.85rem;
  color: var(--muted);
  margin-bottom: 0.4rem;
}
input {
  box-sizing: border-box;
  width: 100%;
  padding: 0.75rem;
  font: inherit;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 4px;
  color: var(--ink);
}
input[aria-invalid='true'] {
  border-color: var(--error);
}
.error {
  color: var(--error);
  font-size: 0.85rem;
  margin: 0.35rem 0 0;
}
.note {
  font-size: 0.85rem;
  color: var(--muted);
  margin: 1.75rem 0 0;
}
</style>