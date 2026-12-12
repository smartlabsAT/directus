import { describe, expect, test } from 'vitest';
import { filterNestedValidationErrors } from '@/utils/filter-nested-validation-errors';

const translationError = { field: 'translations.en-US.description', type: 'required' };
const blocksError = { field: 'blocks.1.title', type: 'required' };

describe('filterNestedValidationErrors', () => {
	test('should return all errors when no fields are given', () => {
		expect(filterNestedValidationErrors([translationError, blocksError])).toEqual([translationError, blocksError]);
	});

	test('should return no errors when no fields are selected', () => {
		expect(filterNestedValidationErrors([translationError, blocksError], [])).toEqual([]);
	});

	test('should keep only errors of the given parent fields', () => {
		expect(filterNestedValidationErrors([translationError, blocksError], ['title', 'blocks'])).toEqual([blocksError]);
	});

	test('should match an error reported on the parent field itself', () => {
		const parentError = { field: 'translations', type: 'nnull' };

		expect(filterNestedValidationErrors([parentError], ['translations'])).toEqual([parentError]);
	});

	test('should not match a parent field by prefix only', () => {
		expect(filterNestedValidationErrors([translationError], ['trans'])).toEqual([]);
	});

	test('should not attribute errors without a field to a selected field', () => {
		const unknownError: { field?: string; type: string } = { type: 'required' };

		expect(filterNestedValidationErrors([unknownError], ['title'])).toEqual([]);
	});
});
