# Story Pictures

Each story has 3 pictures. Source: `art/scenes/<id>.js`. Output: `img/<id>-1.webp`, `-2.webp`, `-3.webp`, in the order of `imagePrompts`. Scenes are built with `art/kit.js` and `art/person.js`, and `art/render.js` turns them into WebP. The output is a raster image, so filters, blur and blend modes are all allowed.

The target look is `art/scenes/example.js` and every earlier scene in `art/scenes/`. Render one and look at it before you start.

## Scene file

```js
// The Wrong Suitcase
const { Scene, mix, lighten, darken, mapPath, capsule, f1, rad } = require("../kit.js");
const ALI = { hair: { style: "short", color: "#1f1819" }, top: { type: "jacket", color: "#35669a" } }; // same person, same definition in all 3 pictures
module.exports = [
  () => { const s = new Scene({ light: [1, -0.6], rim: "#ffdf9e", shade: "#35123c", seed: 11 }); /* s.add(...) */ return s.svg({ tone: ["#ff9f4a", 0.15] }); },
  () => { /* 2 */ }, () => { /* 3 */ }
];
```

The canvas is 1200x800 with (0,0) at the top left. `s.add(...)` draws in order, back to front. Every helper returns SVG text; `s.person()` returns `{ svg, hand: {L,R}, head, hip, k, face }`.

**Light (`new Scene`)**: `light` is the direction the light comes from (`[-1,-0.8]` is top left), `rim` the edge-light colour, `shade` the shadow colour (never black: night navy, purple, deep wine), plus `rimA`, `shadeA`, `seed`. `s.setLight({...})` changes it mid-scene.

**Volume**: `s.shape(path, fill, size)` lights and shades one shape; `s.form(size, ...parts)` does it for a group. Sizes: small objects 4-8, furniture 8-14, buildings and rock 20-35. Wrap every object you draw yourself in one of these; a flat shape stands out badly.

**Light and air**: `glow(x,y,r,color,a)`, `shaft(x1,x2,y1,x3,x4,y2,color,a)`, `lightPatch(x,y,w,h,skew)`, `sun`, `moon`, `stars`, `cloud(x,y,w,color,a,under)`, `rain`, `snow`, `dust(n,x,y,w,h)`, `bokeh(n,x,y,w,h,colors)`, `mist(y,h,color,a)`, `sky(stops,h)`, `shadow(x,y,rx)`, `blur(sd)` (returns an attribute string).

**Land**: `hill(y,amp,top,bottom,n)`, `mountains(y,h,color,{snow,n,fade})`, `tree(x,y,h,leaf)`, `pine(x,y,h,color,snowy)`, `grass(y,n,color,h,x0,x1)`, `flowers`, `water(y,top,bottom,[x,width,color],bottomY)`, `fgLeaves("tl")` (out-of-focus foreground), `birds`.

**Indoors**: `room({wall,wall2,floor,floorY,panel,planks})`, `window(x,y,w,h,view,{frame,cols,rows,curtain})`, `shelf(x,y,w,h,rows)`, `table(x,y,w,h,color,cloth)`, `chair(x,y,h,color,face)`, `lamp(x,y,h,color)`, `pendant(x,y,length,color)`, `picture(x,y,w,h,art)`, `rug`, `plant`, `cup`, `book(x,y,w,color,open)`.

**City**: `building(x,y,w,h,color,{roof,cols,rows,lit,flat,door})`, `skyline(y,h,color,{lit})`, `streetlamp(x,y,h)`, `crowd(y,n,color,h)`.

**Animals**: `cat(x,y,h,color,face,{sit})`, `dog(x,y,h,color,face,{sit})`.

**People** `s.person({...})`:
- `x, y` is where the feet stand; for seated poses (`sit`, `sitBack`, `sitFloor`, or `pose.seat`) `y` is the seat surface. `h` is the adult height (close-up 560-1200, middle 420-560, far 120-300). `age` shrinks children and the elderly by itself; keep `h` the same.
- `view`: `34` (default, looks best), `front`, `side`, `back`. `face: "left"` turns left.
- `pose`: `stand relax walk run sit sitBack sitFloor kneel crouch point reach hold carry cheer wave think bend hips hug lookUp`, or your own angles `{ L:[upperArm,forearm], R:[..], lL:[thigh,shin], lR:[..], lean, head, seat }`. 0 points down, 90 the way the person faces, 180 up, negative backwards. In `34` and `side`, R is the near limb and L the far one.
- `mood`: `calm smile laugh sad worried angry surprise scared think down asleep peace`. `look: [x,y]` moves the pupils, `tilt` the head.
- `age`: `child teen adult old`. `build`: `slim avg broad round`. `skin`: `fair light tan brown deep` or a colour.
- `hair: { style, color, accent }`: `short crop side messy curly afro bob long wavy pony braid bun bald ring headscarf`.
- `top: { type, color, accent, inner, tie, stripe, dots, sleeve, sleeveColor }`: `shirt tee sweater hoodie vest jacket puffer suit coat robe dress`. `sleeve`: `long short roll`.
- `bottom: { type, color, wide }`: `trousers shorts skirt`. Also `tights shoes boots gloves scarf belt apron backpack glasses beard:{type:"full long mustache stubble",color} hat:{type:"cap beanie straw brim flat chef fez turban top crown helmet hood",color,accent}`.
- `prop: { R: (x, y, k, f) => svg }` draws an object in the hand (k scale, f facing 1/-1). `frontProp: true` puts it in front of the hand.

## Building a scene

1. **Composition**: one focal point and three planes: a pale hazy background, the middle where the story happens, and a dark or blurred foreground at an edge (branch, table corner, door frame, shoulder). Change the camera between the 3 pictures: a wide view with small figures, a waist-up close shot, an over-the-shoulder view.
2. **Light**: every scene has a visible light source (window, lamp, fire, moon, screen, sunset) with its glow, shaft or patch on the floor, matching `light`.
3. **Colour**: a narrow palette of 4-6 colours with a warm and cool contrast. `tone` pulls the picture together. Make the palette differ from recent stories.
4. **People**: keep hair and clothes the same across the 3 pictures. Face and `look` show the moment, and people look at each other or at the event. Feet touch the ground; seated people touch the seat.
5. **Detail**: 4-8 objects that tell the scene. No empty tables or bare walls.
6. **Order**: add floor light patches and dust BEFORE people. No dust, snowflake or light shaft over a face.
7. **Never**: readable words, letters, numbers, logos, violence, blood, frightening faces, or details that give away the ending.

If the kit lacks something, write a helper inside your scene file. Do not change `kit.js`, `person.js` or `render.js`.

## Steps

1. If `puppeteer-core` is missing: `npm install --no-save puppeteer-core`.
2. Write `art/scenes/<id>.js`.
3. Run `node art/render.js --sheet /tmp/sheet.png <id>` and look at the image. Use `--one /tmp/one.png <id> <n>` for a large view.
   - A very heavy scene can pass the small sheet and still hang at full size, so check the full-size render too. If it times out more than once, simplify the background first: flat shapes for distant furniture, fewer windows, leaves, flowers and dust.
   - `build: "broad"` with `coat` or `puffer` hides the hand. Pick another build when the hand matters.
4. Ask: does each scene read at a glance? Could it be a book cover? Are arms, legs and objects in place? Is anything empty or flat? Fix, render and look again. A picture you have not looked at after its last change is not finished.
5. Run `node art/render.js <id>` to write the WebP files.
