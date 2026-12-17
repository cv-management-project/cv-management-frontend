<script setup>
import { ref } from 'vue'

defineProps({
  id: { type: String, required: true },
  error: { type: String, default: '' },
  autocomplete: { type: String, default: 'current-password' },
  maxlength: { type: [Number, String], default: null },
})

const model = defineModel({ type: String, default: '' })
const visible = ref(false)
</script>

<template>
  <div class="input-group has-validation">
    <input
      :id="id"
      v-model="model"
      :type="visible ? 'text' : 'password'"
      class="form-control"
      :class="{ 'is-invalid': error }"
      :autocomplete="autocomplete"
      :maxlength="maxlength"
    />
    <button
      type="button"
      class="btn btn-outline-secondary"
      :aria-label="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
      :title="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
      @click="visible = !visible"
    >
      <i class="bi" :class="visible ? 'bi-eye-slash' : 'bi-eye'"></i>
    </button>
    <div class="invalid-feedback">{{ error }}</div>
  </div>
</template>
