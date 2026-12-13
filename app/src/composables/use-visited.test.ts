import { describe, expect, test } from 'vitest';
import { nextTick, ref } from 'vue';
import { useVisited } from '@/composables/use-visited';

describe('useVisited', () => {
	test('should be false until the source is active', () => {
		const active = ref(false);

		expect(useVisited(active).value).toBe(false);
	});

	test('should be true when the source starts active', () => {
		expect(useVisited(ref(true)).value).toBe(true);
	});

	test('should stay true once the source was active', async () => {
		const active = ref(false);
		const visited = useVisited(active);

		active.value = true;
		await nextTick();
		active.value = false;
		await nextTick();

		expect(visited.value).toBe(true);
	});

	test('should accept a getter', async () => {
		const state = ref({ open: false });
		const visited = useVisited(() => state.value.open);

		state.value = { open: true };
		await nextTick();

		expect(visited.value).toBe(true);
	});
});
