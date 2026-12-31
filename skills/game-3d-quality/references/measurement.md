# Measure contact and visibility

## Keep the render and the pose together

Use a frame debugger, engine capture or a test-only hook after a completed draw. Freeze simulation while saving the pose and image. Record the camera, frame ID and simulated time. Check that the ID advances on each new draw. A HUD counter can update more slowly than a joint. Resample a suspected jump at smaller steps and include the last good and first recovered frames.

For a browser fixture with clock control, install the clock before loading the game. With simulation paused, Playwright’s `page.screenshot({ scale: 'css', animations: 'allow' })` keeps screenshot capture from fast-forwarding animations. Check that CSS and simulation are synchronized. Compare full frames at the same scale and browser build. Review thin lines, text and shadow edges at native resolution too.

## Choose a measurement that can fail

| Question | Measurement | What can mislead you |
| --- | --- | --- |
| Did the pose jump? | Track the same point in its parent’s coordinates. Compare displacement divided by elapsed time on adjacent intervals. Log a zero-time state change separately. | The camera turn or a moving platform explains the apparent movement. |
| Is the foot planted? | During support, measure signed distance to the ground at heel, toe, center and rim. Track tangential drift of the same planted point in world space or relative to a moving deck. Check lift separately. | A pivot sits on the slope while the toe cuts through it. |
| Does the hand grip the prop? | Compare palm or finger contacts with the intended handle surface throughout pickup, hold and return. For a loop use the nearest point on its material. | The prop origin sits in the empty center of a ring. |
| Does an object fit? | Transform the moving mesh into the receiver’s frame. Check its sides against the whole rim as it passes and its lowest point against the floor. Refine the closest interval. | Checking vertices or the final pose alone can miss edges crossing between samples. |
| Can the action be seen? | Follow the hand, tip, target and result against foliage, clothing, other actors, foreground effects and HUD. | A projected center falls inside the screen while the action is hidden. |
| Does shading hold up? | Hold the action and view steady. Change daylight, then weather, then quality separately. Check lit and shaded edges, reflections, translucent layers, shimmer and popping in motion. | Changing sky also changed weather, or different graphics hardware changed pixel values. |

Use the same units across both objects. For a hand and a grip anchor, the gap is the length of their world-space difference. Report the worst gap with the handle radius and nearby steady values. For surface contact include penetration and separation independently.

## Track points in any engine

1. Scope each exact object name to its actor and parent joint. Verify the match count. Identify repeated limbs by side and joint chain. Mark hidden ancestors, missing bones and inactive instance slots as unavailable. Recheck identity after instance reordering.
2. Start at the actual contact offset in model coordinates. Apply any active instance transform and the complete parent chain, including scale. For a deforming surface, sample the posed vertex or attachment after skinning and morphs. A rigid object matrix covers rigid points only.
3. Prefer the engine’s projection for the current camera. For split views use each camera’s own rectangle, including offsets and the divider. Keep the final point, HUD rectangles and full screenshot in the same pixel units. Account for letterboxing, canvas position and device scale.
4. To investigate an obstruction, cast from the camera toward several targets, stopping just short of each. Filter hidden parts. Record the nearest blocking surface. Check the actual image for transparent leaves, masks, particles and interface layers. A clear ray can miss a partially covered face.

The optional [projectPoint](../scripts/points.mjs) accepts plain arrays. Supply column-major matrices acting on column vectors. List affine transforms from the point outward in `toWorld`, or omit it for a world point. Pass the camera’s projection times view matrix as `clipFromWorld`. Use `depth: 'zero-to-one'` for that clip range. The default is −1 to 1. The viewport is [left, top, width, height] in capture pixels, with positive clip Y pointing up and image Y down.

This synthetic orthographic example runs from the skill directory.

```sh
node --input-type=module <<'JS'
import { projectPoint } from './scripts/points.mjs'
const sample = projectPoint({
  point: [0.5, 0.5, 0],
  clipFromWorld: [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],
  viewport: [10, 30, 800, 400]
})
console.log(sample)
JS
```

Expect pixel [610, 130] and `inFrame` true. A nonpositive clip W gives a null pixel. Points outside the clip volume can still have pixel coordinates. For the viewer, export `sample.inFrame ? sample.pixel : null`. Keep world measurements in the test log. Projection does not test occlusion.

## Compare actual captures

Copy the [example format](../examples/scoop.json) to a temporary directory with your screenshots. Set `size` to [width, height] of the full PNGs. For each frame in replay order include a `label`, numeric `ms`, and an `image` such as `contact-03.png` in the same directory. Use letters, digits, hyphens and underscores in the filename stem. The optional `points` map holds named [x, y] pairs or null. The optional `hud` map holds named [left, top, width, height] rectangles for visible controls or captions.

Run the viewer command in [the worked example](../SKILL.md#worked-example) with your JSON path. Pair baseline and candidate frames at matching times by listing them consecutively with distinct labels. Pin one and step to the other. Inspect the bare pictures, then toggle the overlay. Point labels can coincide. Check the coordinate list and review the full silhouette even with no warnings. Use short clips and handle the HTML like the source captures because it embeds the images.

## Further reading

- The public [character animation](https://github.com/marginsystems/threejs-game-rendering/blob/d63c7f5c25fb4e63351b24b2597c87a077671201/skills/threejs-character-animation/SKILL.md) and [game rendering](https://github.com/marginsystems/threejs-game-rendering/blob/d63c7f5c25fb4e63351b24b2597c87a077671201/skills/threejs-game-rendering/SKILL.md) skills informed the contact, camera and lighting checks.
- [Blender motion paths](https://docs.blender.org/manual/en/latest/animation/motion_paths.html) and [Unreal Rewind Debugger](https://dev.epicgames.com/documentation/unreal-engine/animation-rewind-debugger-in-unreal-engine) illustrate joint trajectories and replay across state changes.
- Three.js documents [object transforms](https://threejs.org/docs/pages/Object3D.html), [instance matrices](https://threejs.org/docs/pages/InstancedMesh.html#method:getMatrixAt), [projection](https://threejs.org/docs/pages/Vector3.html#project) and [ray casting](https://threejs.org/docs/pages/Raycaster.html).
- Playwright covers [visual comparisons](https://playwright.dev/docs/test-snapshots) and [capture options](https://playwright.dev/docs/api/class-page#page-screenshot).
