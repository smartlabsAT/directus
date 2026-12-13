<script setup lang="ts">
import ExpandMethods from './expand-methods';

const props = withDefaults(
	defineProps<{
		/** Expand on the horizontal instead vertical axis */
		xAxis?: boolean;
		/** Add a custom class to the element that is expanded */
		expandedParentClass?: string;
		/** The content is toggled with v-show (and may be mounted with v-if once), so only v-show runs the hooks */
		persisted?: boolean;
	}>(),
	{
		xAxis: false,
		expandedParentClass: '',
		persisted: false,
	},
);

const emit = defineEmits([
	'beforeEnter',
	'enter',
	'afterEnter',
	'enterCancelled',
	'beforeLeave',
	'leave',
	'afterLeave',
	'leaveCancelled',
]);

const methods = ExpandMethods(props.expandedParentClass, props.xAxis, emit);
</script>

<template>
	<Transition name="expand-transition" mode="in-out" :persisted="persisted" v-on="methods">
		<slot />
	</Transition>
</template>
