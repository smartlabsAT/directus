import { type MaybeRefOrGetter, readonly, type Ref, ref, toValue, watch } from 'vue';

/**
 * Whether the source has been active at least once. Lets collapsible containers mount their content lazily and keep
 * it mounted while hidden, so the interfaces inside keep their state and nested validation reports.
 */
export function useVisited(active: MaybeRefOrGetter<boolean>): Readonly<Ref<boolean>> {
	const visited = ref(toValue(active));

	watch(
		() => toValue(active),
		(isActive) => {
			if (isActive) visited.value = true;
		},
	);

	return readonly(visited);
}
