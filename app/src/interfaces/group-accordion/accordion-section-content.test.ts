import { mount } from '@vue/test-utils';
import { describe, expect, test } from 'vitest';
import AccordionSectionContent from './accordion-section-content.vue';
import TransitionExpand from '@/components/transition/expand.vue';

const slots = { default: '<p class="fields">Fields</p>' };

describe('accordion section content', () => {
	test('should not mount the fields before the section is opened', () => {
		const wrapper = mount(AccordionSectionContent, { props: { active: false }, slots });

		expect(wrapper.find('.fields').exists()).toBe(false);
	});

	test('should mount the fields of a section that starts open', () => {
		const wrapper = mount(AccordionSectionContent, { props: { active: true }, slots });

		expect(wrapper.find('.fields').exists()).toBe(true);
	});

	test('should run the enter transition once when the section opens', async () => {
		const wrapper = mount(AccordionSectionContent, {
			props: { active: false },
			slots,
			global: { stubs: { transition: false } },
		});

		await wrapper.setProps({ active: true });

		expect(wrapper.findComponent(TransitionExpand).emitted('enter')).toHaveLength(1);
	});

	test('should keep the fields mounted but hidden after the section closes', async () => {
		const wrapper = mount(AccordionSectionContent, { props: { active: false }, slots });

		await wrapper.setProps({ active: true });
		await wrapper.setProps({ active: false });

		expect(wrapper.find('.fields').exists()).toBe(true);
		expect(wrapper.find('.fields').element.parentElement?.getAttribute('style')).toContain('display: none');
	});
});
