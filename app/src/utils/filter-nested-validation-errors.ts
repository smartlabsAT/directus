/**
 * Nested validation errors carry a dotted path that starts with the parent field (e.g. `translations.en-US.title`).
 * Keeps the errors of the given parent fields: all of them without a field list, none for an empty one.
 */
export function filterNestedValidationErrors<T extends { field?: string }>(errors: T[], fields?: string[] | null): T[] {
	if (!fields) return errors;

	return errors.filter((error) => {
		const parentField = error.field?.split('.')[0];

		return parentField !== undefined && fields.includes(parentField);
	});
}
