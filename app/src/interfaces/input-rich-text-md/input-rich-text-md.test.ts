import { createTestingPinia } from '@pinia/testing';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { applyEdit } from './edits';
import InputRichTextMd from './input-rich-text-md.vue';
import type { GlobalMountOptions } from '@/__utils__/types.d.ts';
import { i18n } from '@/lang';

vi.mock('./edits', async (importOriginal) => ({
	...(await importOriginal<typeof import('./edits')>()),
	applyEdit: vi.fn(),
}));

const global: GlobalMountOptions = {
	plugins: [i18n, createTestingPinia({ createSpy: vi.fn })],
	directives: { tooltip: () => {}, preventFocusout: () => {} },
	stubs: {
		VButton: true,
		VDialog: true,
		VIcon: true,
		VInput: true,
		VItemGroup: true,
		VMenu: true,
		VTextOverflow: true,
		VUpload: true,
	},
};

const B_KEY_CODE = 66;
const Q_KEY_CODE = 81;

const CONTROL: KeyboardEventInit = { key: 'Control', ctrlKey: true };
const BOLD: KeyboardEventInit = { key: 'b', code: 'KeyB', keyCode: B_KEY_CODE, ctrlKey: true };
const ALT: KeyboardEventInit = { key: 'Alt', ctrlKey: true, altKey: true };
const QUOTE: KeyboardEventInit = { key: 'q', code: 'KeyQ', keyCode: Q_KEY_CODE, ctrlKey: true, altKey: true };
// On Windows, AltGr reports Control and Alt, like AltGr+Q typing @ on a German keyboard
const ALT_GRAPH: KeyboardEventInit = { key: 'AltGraph', ctrlKey: true, altKey: true };
const AT_SIGN: KeyboardEventInit = { key: '@', code: 'KeyQ', keyCode: Q_KEY_CODE, ctrlKey: true, altKey: true };

/** Presses the keys one after the other, like a user does, and returns the keydown event of the last one */
function pressKeys(target: Element, keys: KeyboardEventInit[]): KeyboardEvent {
	let lastEvent = new KeyboardEvent('keydown');

	for (const key of keys) {
		lastEvent = new KeyboardEvent('keydown', { ...key, bubbles: true, cancelable: true });
		target.dispatchEvent(lastEvent);
	}

	target.dispatchEvent(new KeyboardEvent('keyup', { ...keys[0], bubbles: true }));
	return lastEvent;
}

function mountFocusedEditor() {
	const wrapper = mount(InputRichTextMd, { props: { value: '' }, global, attachTo: document.body });
	const editorText = wrapper.find('.CodeMirror [contenteditable]').element as HTMLElement;
	editorText.focus();
	return { wrapper, editorText };
}

describe('input-rich-text-md formatting shortcuts', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		vi.clearAllMocks();
	});

	test('format the text of the editor that has the focus', () => {
		const { wrapper, editorText } = mountFocusedEditor();

		const event = pressKeys(editorText, [CONTROL, BOLD]);

		expect(applyEdit).toHaveBeenCalledWith(expect.anything(), 'bold', undefined);
		expect(event.defaultPrevented).toBe(true);
		wrapper.unmount();
	});

	test('quote with Ctrl+Alt+Q', () => {
		const { wrapper, editorText } = mountFocusedEditor();

		pressKeys(editorText, [CONTROL, ALT, QUOTE]);

		expect(applyEdit).toHaveBeenCalledWith(expect.anything(), 'blockquote', undefined);
		wrapper.unmount();
	});

	test('type characters entered with AltGr, like @ on a German keyboard', () => {
		const { wrapper, editorText } = mountFocusedEditor();

		const event = pressKeys(editorText, [CONTROL, ALT_GRAPH, AT_SIGN]);

		expect(applyEdit).not.toHaveBeenCalled();
		expect(event.defaultPrevented).toBe(false);
		wrapper.unmount();
	});

	test('leave the text alone while a control outside of it has the focus, like the preview toggle', () => {
		const wrapper = mount(InputRichTextMd, { props: { value: '' }, global, attachTo: document.body });
		const toggle = wrapper.find('.interface-input-rich-text-md').element.appendChild(document.createElement('button'));
		toggle.focus();

		const event = pressKeys(toggle, [CONTROL, BOLD]);

		expect(applyEdit).not.toHaveBeenCalled();
		expect(event.defaultPrevented).toBe(false);
		wrapper.unmount();
	});

	test('leave the keys to the browser while nothing has the focus, like for an editor in a collapsed group', () => {
		const wrapper = mount(InputRichTextMd, { props: { value: '' }, global, attachTo: document.body });
		(document.activeElement as HTMLElement | null)?.blur();

		const event = pressKeys(document.body, [CONTROL, BOLD]);

		expect(applyEdit).not.toHaveBeenCalled();
		expect(event.defaultPrevented).toBe(false);
		wrapper.unmount();
	});
});
