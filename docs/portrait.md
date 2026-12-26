# Portrait reference

Portrait 01 is the reference for the public site. The initial route renders its opening section. Profile links give the buttons working destinations while the Work and About pages are pending. The theme switch changes the current page only. The full appearance menu, site navigation and lower page sections belong to the portfolio build.

## Visual system

Use [tokens.css](../src/app/tokens.css) for shared values and CSS Modules for component layout. Keep the four font families and their [license notices](../public/font-licenses.txt) together.

| Role                    | Specification                                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Name and headings       | Fraunces, weight 460 for the name with optical size 132 and softness 8. Set the surname in italic with a 0.54em inset. |
| Biography and long text | Newsreader. Set the introduction at 19px with 1.59 line height and a maximum width of 487px.                           |
| Controls                | Instrument Sans, 14–15px. Reserve at least 44px of height for each target.                                             |
| Labels                  | IBM Plex Mono at 12px with 0.14em tracking for the introductory line.                                                  |
| Default palette         | Iris on dark paper. The primary text is warm white, and lavender marks the surname and selected state.                 |
| Alternate palette       | Iris on warm white, dark ink and a purple accent. Use semantic colour variables in both modes.                         |

The desktop container is 1100px including 24px gutters. The opening uses a 54/46 split and 77px of space above it. At 985px tighten the spacing. At 680px and below place the portrait after the introduction. Move its selector above the image on short phones. The 20px gutters at 370px and below keep both actions in reach.

The image frame keeps a 0.77 aspect ratio. Preserve the original top-aligned monochrome crops and slight zoom for Off duty. The waveform is a still drawing derived from the selected photograph's index.

## Interaction checks

- On first paint, show Engineer and an immediately usable email link.
- Select a tab, use the horizontal arrow keys or activate the photograph. The biography, link, image and waveform should change together. The frame and controls should stay in place.
- Use a 200ms crossfade, a 220ms underline reveal and 160ms press feedback. Keyboard focus and reduced motion should make state changes immediate.
- Keep visible focus rings, active text and an underline. Do not rely on colour alone.
- Maintain the prototype’s quiet layout. Leave out the comparison picker, alternate designs, Lab and decorative arrows.
