// The Godot engine is larger than the 25 MiB the host accepts for one file, so the build
// publishes it gzipped. This hands Godot the unpacked engine when it asks for the .wasm.
(() => {
	'use strict';

	const plainFetch = window.fetch.bind(window);

	window.fetch = async (input, init) => {
		const url = typeof input === 'string' || input instanceof URL ? String(input) : input.url;
		const path = url.split(/[?#]/)[0];
		if (!path.endsWith('.wasm')) {
			return plainFetch(input, init);
		}
		if (typeof DecompressionStream === 'undefined') {
			throw new Error('This browser is too old to run the game. Please update it.');
		}
		const packed = await plainFetch(`${path}.gz${url.slice(path.length)}`, init);
		if (!packed.ok) {
			return packed;
		}
		const reader = packed.body.getReader();
		const first = await reader.read();
		const whole = new ReadableStream({
			start(controller) {
				if (first.done) {
					controller.close();
				} else {
					controller.enqueue(first.value);
				}
			},
			async pull(controller) {
				const { done, value } = await reader.read();
				if (done) {
					controller.close();
				} else {
					controller.enqueue(value);
				}
			},
		});
		// Some servers mark the file as gzip themselves, and then the browser has already
		// unpacked it: only unpack what still starts like a gzip file.
		const gzipped = !first.done && first.value[0] === 0x1f && first.value[1] === 0x8b;
		return new Response(gzipped ? whole.pipeThrough(new DecompressionStream('gzip')) : whole, {
			headers: { 'Content-Type': 'application/wasm' },
		});
	};
})();
