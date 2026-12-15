import { createTestingPinia } from '@pinia/testing';
import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';
import MapInterface from './map.vue';
import type { GlobalMountOptions } from '@/__utils__/types.d.ts';
import { i18n } from '@/lang';

const BACKSPACE_KEY_CODE = 8;
const DELETE_KEY_CODE = 46;

const mocks = vi.hoisted(() => ({
	drawInstances: [] as { trash: ReturnType<typeof vi.fn> }[],
	loadHandlers: [] as (() => void)[],
}));

vi.mock('maplibre-gl', () => {
	class Control {
		on = vi.fn();
	}

	const toggle = () => ({ enable: vi.fn(), disable: vi.fn() });

	class Map {
		dragPan = toggle();
		scrollZoom = toggle();
		boxZoom = toggle();
		keyboard = toggle();
		doubleClickZoom = toggle();
		touchZoomRotate = toggle();
		addControl = vi.fn();
		removeControl = vi.fn();
		hasControl = vi.fn(() => false);
		setStyle = vi.fn();
		fitBounds = vi.fn();
		resize = vi.fn();
		remove = vi.fn();
		project = vi.fn();

		on(event: string, layerOrHandler: unknown) {
			if (event === 'load') mocks.loadHandlers.push(layerOrHandler as () => void);
		}
	}

	return { Map, AttributionControl: Control, GeolocateControl: Control, NavigationControl: Control };
});

vi.mock('@mapbox/mapbox-gl-draw', () => {
	class MapboxDraw {
		static constants = { classes: {} };
		static modes = {};

		trash = vi.fn();
		deleteAll = vi.fn();
		changeMode = vi.fn();
		add = vi.fn();
		delete = vi.fn();
		getAll = vi.fn(() => ({ features: [] }));

		constructor() {
			mocks.drawInstances.push(this);
		}
	}

	return { default: MapboxDraw };
});

vi.mock('@mapbox/mapbox-gl-draw-static-mode', () => ({ default: {} }));
vi.mock('@mapbox/mapbox-gl-geocoder', () => ({ default: class {} }));
vi.mock('@/utils/geometry/maplibre-worker', () => ({}));

const global: GlobalMountOptions = {
	plugins: [i18n, createTestingPinia({ createSpy: vi.fn })],
	stubs: { VButton: true, VCardActions: true, VIcon: true, VInfo: true, VNotice: true, VSelect: true },
};

function mountLoadedMap() {
	const wrapper = mount(MapInterface, {
		props: { value: null, type: 'geometry', geometryType: 'Point' },
		global,
		attachTo: document.body,
	});

	for (const handler of mocks.loadHandlers) handler();

	return wrapper;
}

function pressKey(target: Element, keyCode: number) {
	target.dispatchEvent(new KeyboardEvent('keydown', { keyCode, bubbles: true }));
}

function currentDraw() {
	return mocks.drawInstances.at(-1)!;
}

describe('map interface', () => {
	afterEach(() => {
		document.body.innerHTML = '';
		mocks.drawInstances.length = 0;
		mocks.loadHandlers.length = 0;
	});

	// Deleting with the keyboard is left to MapboxDraw, which only reacts to keys pressed on the focused map canvas
	test.each([BACKSPACE_KEY_CODE, DELETE_KEY_CODE])(
		'keeps the selected feature on key %i typed into another field',
		(keyCode) => {
			const wrapper = mountLoadedMap();
			const otherInput = document.body.appendChild(document.createElement('input'));

			pressKey(otherInput, keyCode);

			expect(currentDraw().trash).not.toHaveBeenCalled();

			wrapper.unmount();
		},
	);

	test.each([BACKSPACE_KEY_CODE, DELETE_KEY_CODE])(
		'keeps the selected feature on key %i typed into a text field inside the map, like the geocoder',
		(keyCode) => {
			const wrapper = mountLoadedMap();
			const geocoderInput = wrapper.find('.map > div').element.appendChild(document.createElement('input'));

			pressKey(geocoderInput, keyCode);

			expect(currentDraw().trash).not.toHaveBeenCalled();

			wrapper.unmount();
		},
	);
});
