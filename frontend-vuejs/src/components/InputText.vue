<template>
    <div class="mb-4">
        <input v-model="value" :type="type || 'text'" :placeholder="placeholder"
            class="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
        <p v-if="errorMessage" class="mt-1 text-sm text-red-500">{{ errorMessage }}</p>
    </div>
</template>

<script setup>
import { useField } from 'vee-validate';

const props = defineProps({
    name: String,
    type: String,
    placeholder: String,
});

const { value, errorMessage } = useField(() => props.name);
</script>
