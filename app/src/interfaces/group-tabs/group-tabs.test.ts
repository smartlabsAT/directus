import type { Field } from '@directus/types';
import { mount } from '@vue/test-utils';
import { describe, expect, test } from 'vitest';
import GroupTabs from './group-tabs.vue';
import type { GlobalMountOptions } from '@/__utils__/types.d.ts';
import VForm from '@/components/v-form/v-form.vue';
import { i18n } from '@/lang';

const groupFieldName = 'tabs';

function tabField(field: string): Field {
	return {
		field,
		collection: 'articles',
		name: field,
		type: 'alias',
		schema: null,
		meta: { field, group: groupFieldName, special: ['alias', 'no-data', 'group'], interface: 'group-raw' } as any,
	};
}

const groupField: Field = {
	field: groupFieldName,
	collection: 'articles',
	name: 'Tabs',
	type: 'alias',
	schema: null,
	meta: { field: groupFieldName, special: ['alias', 'no-data', 'group'], interface: 'group-tabs' } as any,
};

const global: GlobalMountOptions = {
	stubs: { VForm: true, VIcon: true, VChip: true },
	plugins: [i18n],
	directives: { tooltip: () => {} },
};

describe('group-tabs', () => {
	test('mounts the fields of a tab only once it is opened and keeps them while it is hidden', async () => {
		const wrapper = mount(GroupTabs, {
			props: {
				field: groupField,
				fields: [groupField, tabField('content'), tabField('seo')],
				values: {},
				initialValues: {},
				primaryKey: '1',
			},
			global,
		});

		expect(wrapper.findAllComponents(VForm)).toHaveLength(1);

		await wrapper.findAll('.tab-trigger')[1]!.trigger('mousedown', { button: 0, ctrlKey: false });

		expect(wrapper.findAllComponents(VForm)).toHaveLength(2);
	});

	test('hides the panel of the inactive tab and keeps its form instance when switching back', async () => {
		const wrapper = mount(GroupTabs, {
			props: {
				field: groupField,
				fields: [groupField, tabField('content'), tabField('seo')],
				values: {},
				initialValues: {},
				primaryKey: '1',
			},
			global,
		});

		const firstForm = wrapper.findComponent(VForm).vm;
		const [contentTab, seoTab] = wrapper.findAll('.tab-trigger');

		await seoTab!.trigger('mousedown', { button: 0, ctrlKey: false });

		expect(wrapper.findAll('.tab-content')[0]!.attributes()).toHaveProperty('hidden');

		await contentTab!.trigger('mousedown', { button: 0, ctrlKey: false });

		expect(wrapper.findAllComponents(VForm)[0]!.vm).toBe(firstForm);
		expect(wrapper.findAll('.tab-content')[0]!.attributes()).not.toHaveProperty('hidden');
	});
});
