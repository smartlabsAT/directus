import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, Mock, test, vi } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { type ShortcutOptions, useShortcut } from './use-shortcut.js';

function getTestComponent(shortcut: string, handler: () => void) {
	return defineComponent({
		setup() {
			useShortcut(shortcut, handler);
		},
		render: () => h('div'),
	});
}

function getScopedTestComponent(shortcut: string, handler: () => void, options?: ShortcutOptions) {
	return defineComponent({
		setup() {
			const element = ref<HTMLElement>();
			useShortcut(shortcut, handler, element, options);
			return () => h('div', { ref: element }, [h('input')]);
		},
	});
}

describe('useShortcut', () => {
	let shortcutHandler: Mock;

	beforeEach(() => {
		shortcutHandler = vi.fn();
	});

	afterEach(() => {
		vi.clearAllMocks();
	});

	test.each(['Control', 'Command'])('should map "%s" key to "meta"', async (testKey) => {
		const keys = ['meta', 's'];
		const testComponent = getTestComponent(keys.join('+'), shortcutHandler);
		const wrapper = mount(testComponent, { attachTo: document.body });

		// intentionally not using keys[0] as we want to test Control/Command, not meta itself
		await wrapper.trigger('keydown', { key: testKey });
		await wrapper.trigger('keydown', { key: keys[1] });
		await wrapper.trigger('keyup', { key: testKey });

		expect(shortcutHandler).toHaveBeenCalledOnce();
	});

	test('should trigger with combination of shortcut keys', async () => {
		const keys = ['meta', 'alt', 'c'];
		const testComponent = getTestComponent(keys.join('+'), shortcutHandler);
		const wrapper = mount(testComponent, { attachTo: document.body });

		for (const key of keys) {
			await wrapper.trigger('keydown', { key });
		}

		await wrapper.trigger('keyup', { key: keys[0] });

		expect(shortcutHandler).toHaveBeenCalledOnce();
	});

	describe('scoped to an element', () => {
		const modifierKey = 'meta';
		const keys = [modifierKey, 'b'];

		/** Presses the shortcut on the given target and returns the keydown event of its last key */
		function pressShortcut(target: Element): KeyboardEvent {
			let lastEvent = new KeyboardEvent('keydown');

			for (const key of keys) {
				lastEvent = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
				target.dispatchEvent(lastEvent);
			}

			target.dispatchEvent(new KeyboardEvent('keyup', { key: modifierKey, bubbles: true }));
			return lastEvent;
		}

		function mountScoped(options?: ShortcutOptions) {
			return mount(getScopedTestComponent(keys.join('+'), shortcutHandler, options), { attachTo: document.body });
		}

		test('should trigger while nothing has the focus', () => {
			const wrapper = mountScoped();

			pressShortcut(document.body);

			expect(shortcutHandler).toHaveBeenCalledOnce();
			wrapper.unmount();
		});

		test('should trigger with requireFocus while an element inside has the focus', () => {
			const wrapper = mountScoped({ requireFocus: true });
			const input = wrapper.find('input').element;
			input.focus();

			const event = pressShortcut(input);

			expect(shortcutHandler).toHaveBeenCalledOnce();
			expect(event.defaultPrevented).toBe(true);
			wrapper.unmount();
		});

		test('should leave the keys to the browser with requireFocus while nothing has the focus', () => {
			const wrapper = mountScoped({ requireFocus: true });

			const event = pressShortcut(document.body);

			expect(shortcutHandler).not.toHaveBeenCalled();
			expect(event.defaultPrevented).toBe(false);
			wrapper.unmount();
		});
	});
});
