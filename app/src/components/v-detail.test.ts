import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TransitionExpand from './transition/expand.vue';
import VDetail from './v-detail.vue';
import type { GlobalMountOptions } from '@/__utils__/types';
import { i18n } from '@/lang';

afterEach(() => {
	vi.clearAllMocks();
});

const global: GlobalMountOptions = {
	stubs: {
		VIcon: true,
	},
	plugins: [i18n],
};

describe('Component', () => {
	it('should mount', () => {
		const wrapper = mount(VDetail, { global });

		expect(wrapper.exists()).toBe(true);
	});

	it('should render chevron icon button disabled when disabled', () => {
		const wrapper = mount(VDetail, {
			props: {
				disabled: true,
			},
			global,
		});

		expect(wrapper.find('v-icon-stub[name="chevron_right"]').exists()).toBe(true);
		expect(wrapper.find('v-icon-stub[name="chevron_right"]').attributes('disabled')).toBe('true');
	});

	it('should unmount the content when closed', async () => {
		const wrapper = mount(VDetail, {
			props: { modelValue: true },
			slots: { default: '<p class="body">Body</p>' },
			global,
		});

		await wrapper.setProps({ modelValue: false });

		expect(wrapper.find('.body').exists()).toBe(false);
	});

	it('should run the enter transition once per opening', async () => {
		const wrapper = mount(VDetail, {
			props: { modelValue: false },
			slots: { default: '<p class="body">Body</p>' },
			global: { ...global, stubs: { ...global.stubs, transition: false } },
		});

		await wrapper.setProps({ modelValue: true });

		expect(wrapper.findComponent(TransitionExpand).emitted('enter')).toHaveLength(1);
	});

	it('should run the enter transition once per opening when keeping the content mounted', async () => {
		const wrapper = mount(VDetail, {
			props: { modelValue: false, keepMounted: true },
			slots: { default: '<p class="body">Body</p>' },
			global: { ...global, stubs: { ...global.stubs, transition: false } },
		});

		await wrapper.setProps({ modelValue: true });
		expect(wrapper.findComponent(TransitionExpand).emitted('enter')).toHaveLength(1);

		await wrapper.setProps({ modelValue: false });
		await wrapper.setProps({ modelValue: true });
		expect(wrapper.findComponent(TransitionExpand).emitted('enter')).toHaveLength(2);
	});

	it('should not mount the content before it is opened when keeping it mounted', () => {
		const wrapper = mount(VDetail, {
			props: { modelValue: false, keepMounted: true },
			slots: { default: '<p class="body">Body</p>' },
			global,
		});

		expect(wrapper.find('.body').exists()).toBe(false);
	});

	it('should keep the content mounted but hidden after it was opened', async () => {
		const wrapper = mount(VDetail, {
			props: { modelValue: true, keepMounted: true },
			slots: { default: '<p class="body">Body</p>' },
			global,
		});

		await wrapper.setProps({ modelValue: false });

		expect(wrapper.find('.body').exists()).toBe(true);
		expect(wrapper.find('.content').attributes('style')).toContain('display: none');
	});
});
