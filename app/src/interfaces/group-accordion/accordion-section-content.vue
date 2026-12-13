<script setup lang="ts">
import TransitionExpand from '@/components/transition/expand.vue';
import { useVisited } from '@/composables/use-visited';

const props = defineProps<{
	active: boolean;
}>();

const visited = useVisited(() => props.active);
</script>

<template>
	<TransitionExpand persisted>
		<div v-if="visited" v-show="active">
			<slot />
		</div>
	</TransitionExpand>
</template>
