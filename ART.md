# Story Illustrations

Each story has 3 pictures written by hand as SVG code: `img/<id>-1.svg`, `img/<id>-2.svg`, `img/<id>-3.svg`. Draw them from the story's `imagePrompts`, in order.

## Technical rules

- The file starts exactly with `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600">`. No width or height attributes. The whole canvas is covered, with no transparent gaps.
- Size is 2 KB to 12 KB.
- Banned: `<text>`, `<image>`, `<script>`, `<style>`, `<foreignObject>`, `<filter>`, `<use>`, and any external link. Filters are slow on phones.
- Allowed: `rect`, `circle`, `ellipse`, `path`, `polygon`, `polyline`, `line`, `g`, `defs`, `linearGradient`, `radialGradient`, `clipPath`, `transform`, `opacity`.
- At least 18 shapes and at least one gradient.

## Style

A warm modern storybook illustration: flat layered shapes, soft gradients, strong composition.

- **Depth:** at least three layers (background, middle, foreground). The background is never one flat colour. A light source gets a glow from a `radialGradient`.
- **One focal point:** one thing catches the eye and everything around it stays calm. Freeze the dramatic moment of the scene.
- **Colour:** 4-6 main colours per scene, with light chosen for the mood: night blue, sunset orange, lamp yellow. No large areas of pure black or pure white. Vary the palette from story to story.
- **People:** simple and well proportioned. The head is a circle or oval, the body one flowing shape, the limbs rounded thick strokes or shapes. Hair and clothes stay the same across the 3 pictures so the same person is recognisable. Faces are minimal: dot eyes, short brows, a small mouth, no nose. Side views, back views or small distant figures often look best. Hands have no detail.
- **Detail:** 3-6 concrete objects that tell the scene (a book, a lamp, a suitcase, a boat). A figure on a plain background is not enough.
- **Never:** words, letters, numbers, logos, violence, blood, frightening faces, or details that give away the ending.

Check coordinates as you write: feet on the ground, arms attached at the shoulders, objects resting on surfaces, nothing floating by accident.
