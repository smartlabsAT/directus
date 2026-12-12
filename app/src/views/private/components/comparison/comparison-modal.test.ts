import { createTestingPinia } from '@pinia/testing';
import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, test, vi } from 'vitest';
import { computed, ComputedRef, defineComponent, h, ref } from 'vue';
import ComparisonModal from './comparison-modal.vue';
import { Tooltip } from '@/__utils__/tooltip';
import { useInjectNestedValidation, useNestedValidation } from '@/composables/use-nested-validation';
import { i18n } from '@/lang';

vi.mock('./use-comparison', () => ({
	useComparison: () => ({
		comparisonData: ref({ base: {}, incoming: {} }),
		selectedComparisonFields: ref([]),
		userUpdated: ref(null),
		baseUserUpdated: ref(null),
		mainHash: ref(''),
		allFieldsSelected: computed(() => false),
		someFieldsSelected: computed(() => false),
		availableFieldsCount: computed(() => 0),
		comparisonFields: computed(() => new Set()),
		userLoading: ref(false),
		baseUserLoading: ref(false),
		baseDisplayName: computed(() => ''),
		deltaDisplayName: computed(() => ''),
		normalizedData: computed(() => null),
		toggleSelectAll: vi.fn(),
		toggleComparisonField: vi.fn(),
		fetchComparisonData: vi.fn(),
		fetchUserUpdated: vi.fn(),
		fetchBaseItemUserUpdated: vi.fn(),
		persistedCompareToOption: ref('Previous'),
		isFirstRevision: computed(() => false),
		isLatestRevision: computed(() => false),
	}),
}));

let mountedReportingForms = 0;

const reportingForm = defineComponent({
	setup() {
		mountedReportingForms++;

		useInjectNestedValidation().updateNestedValidationErrors('translations', [
			{ field: 'translations.en-US.description', type: 'required' },
		]);

		return () => h('div');
	},
});

describe('comparison modal', () => {
	test('should keep nested validation reports of its forms out of the surrounding item form', async () => {
		let outerErrors: ComputedRef<any[]> | undefined;
		mountedReportingForms = 0;

		const itemForm = defineComponent({
			setup() {
				outerErrors = useNestedValidation().nestedValidationErrors;

				return () => h(ComparisonModal, { modelValue: true, collection: 'articles', primaryKey: 1, mode: 'version' });
			},
		});

		mount(itemForm, {
			global: {
				plugins: [i18n, createTestingPinia({ createSpy: vi.fn })],
				stubs: {
					VDialog: { template: '<div><slot /></div>' },
					VForm: reportingForm,
					VButton: true,
					VCheckbox: true,
					VIcon: true,
					ComparisonHeader: true,
					ComparisonToggle: true,
				},
				directives: { tooltip: Tooltip },
			},
		});

		await flushPromises();

		expect(mountedReportingForms).toBe(2);
		expect(outerErrors?.value).toEqual([]);
	});
});
