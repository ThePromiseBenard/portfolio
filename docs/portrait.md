# Portrait reference

Portrait 01 is the reference for the public site. The public pages share navigation, appearance controls, a contact section and social links. The monogram returns home. At 790px and below, the navigation opens in a dialog. Without scripting the links wrap in the header.

The appearance menu offers light and dark modes with eight accent colours. Iris on dark paper is the default. The browser saves the mode and colour locally when storage is available. Printed pages use dark ink on white paper.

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

About, Work and Writing open with a page-specific drawing at widths of 945px or more. The timeline uses year links, so each milestone has a shareable address. The first three case studies appear on Home and About.

The archive uses the full page width, with category and date beside each title and summary. At 680px and below the metadata sits above the title. The reader limits text to 684px and uses Newsreader at 18–21px. Long code lines and equations scroll within the reading column.

## Interaction checks

- On first paint, show Engineer and an immediately usable email link.
- Select a tab, use the horizontal arrow keys or activate the photograph. The biography, link, image and waveform should change together. The frame and controls should stay in place.
- Use a 200ms crossfade, a 220ms underline reveal and 160ms press feedback. Keyboard focus and reduced motion should make state changes immediate.
- Keep visible focus rings, active text and an underline. Do not rely on colour alone.
- Check that Escape closes either menu and restores focus. Follow a year link and check that focus reaches the story. Test the contact link after navigating between pages.
- Check the CV on both A4 and US Letter. Keep the email and all seven roles visible and omit the site controls.
- Maintain the prototype’s quiet layout. Leave out the comparison picker, alternate designs, Lab and decorative arrows.
