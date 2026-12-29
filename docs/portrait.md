# Portrait reference

Portrait 01 is the reference for the public site. The public pages share navigation, appearance controls, a contact section and social links. The portrait and signature link back home. The identity and single photograph below supersede the original prototype’s portrait tabs. At 790px and below, the navigation opens in a dialog. Without scripting the links wrap in the header.

The appearance menu offers light and dark modes with eight accent colours. Iris on dark paper is the default. The browser saves the mode and colour locally when storage is available. Printed pages use dark ink on white paper.

## Visual system

Use [tokens.css](../src/app/tokens.css) for shared values and CSS Modules for component layout. Keep the four font families and their [license notices](../public/font-licenses.txt) together. The Fraunces files are trimmed from version 1.000 and add tone-marked ẹ, ọ, ị and ụ plus ǹ for Yoruba and Igbo, composed from the font’s own accents. Replacing them with a standard download loses those letters.

| Role                    | Specification                                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Name and headings       | Fraunces, weight 460 for the name with optical size 132 and softness 8. Set the surname in italic with a 0.43em inset. |
| Biography and long text | Newsreader. Set the introduction at 19px with 1.59 line height and a maximum width of 487px.                           |
| Controls                | Instrument Sans, 14–15px. Reserve at least 44px of height for each target.                                             |
| Labels                  | IBM Plex Mono at 12px with 0.14em tracking for the introductory line.                                                  |
| Default palette         | Iris on dark paper. The primary text is warm white, and lavender marks the surname and selected state.                 |
| Alternate palette       | Iris on warm white, dark ink and a purple accent. Use semantic colour variables in both modes.                         |

The desktop container is 1100px including 24px gutters. The opening uses a 54/46 split and 77px of space above it. At 985px tighten the spacing. At 680px and below place the portrait after the introduction and links. The 20px gutters at 370px and below keep both actions in reach.

The name uses two lines, with Promise Benard above the italic Augustine. Keep the smiling Teacher portrait in a square frame with a top-aligned monochrome crop and a still waveform behind it. The caption places Nigeria and the local time beneath the photograph.

For the home link and share cards, center the [portrait close-up](../src/components/portfolio/art/face.png) above the hand-lettered [ThePromisebenard signature](../src/components/portfolio/signature.tsx). The browser icon uses the same close-up at 16, 32, 48, 64 and 96 pixels.

At widths of 945px or more, Work and Writing reserve 38% of the opening for a tinted print up to 300px wide. The computer displays the portrait waveform. The typewriter writes a welcome note signed ThePromisebenard. Each animation plays once in under five seconds and replays on hover. Reduced motion and shared links show the finished artwork. Smaller screens keep the opening text-only.

About tells the career as two threads, teaching and building. They share a line through the physics years, part after 2017 and meet again at the end. Each story sits beside the thread that owns it. The lines draw themselves down to 72% of the screen height as the page scrolls. Reduced motion and browsers without scroll-driven animation show them complete. At 790px and below both threads move to the left margin. Every story has a shareable address, such as `/about#year-2024`. The first three case studies appear on Home.

The archive uses the full page width, with category and date beside each title and summary. At 680px and below the metadata sits above the title. The reader limits text to 684px and uses Newsreader at 18–21px. Long code lines and equations scroll within the reading column. Articles with three or more headings use the left margin for a sticky contents list when the reader has at least 1000px of space. At smaller widths the list folds into the article. The current section uses an underline and the active accent. Short articles keep the full reading column without a contents list.

An essay ends with its topics in a labelled row, then up to two columns of essay cards. Each card carries the category, title, summary and date, and the whole card opens the essay. The archive ends with **Newer**, page numbers and **Older**. At 680px and below the numbers become “Page 2 of 25”.

## Interaction checks

- On first paint, show Product Engineer, the full name, the photograph and both links. The portrait has no controls.
- Show Nigeria and WAT without scripting. With scripting, show Lagos time to the minute in 24-hour format, independent of visitor location.
- Keep press feedback at 160ms and respect reduced motion.
- Keep visible focus rings, active text and an underline. Do not rely on colour alone.
- Check that Escape closes either menu and restores focus. Open a year address on About and check that Tab continues from that story. Test the contact link after navigating between pages.
- Check the CV on both A4 and US Letter. Keep the email and all seven roles visible and omit the site controls.
- Maintain the prototype’s quiet layout. Leave out the comparison picker, alternate designs, Lab and decorative arrows.

## Loading without movement

Reserve the final size of anything that arrives late. Do not hide, fade or delay content to disguise a jump.

- [skeleton.tsx](../src/components/skeleton.tsx) provides `Bar`, `Lines` and `LoadingStatus`. Put bars inside the same elements and classes as the real content, so each line keeps its height. Show text you already have instead of a bar.
- Bars wait 120 ms before appearing, so a fast response does not flash. Reduced motion removes the moving light.
- [fonts.css](../src/app/fonts.css) stretches system fonts to the measured width of each web font. Use `--display-large` for headings with `"opsz" 132`, `--display-title` for wide essay titles and `--display` elsewhere. Measure again if you replace a font file.
- [loading.spec.ts](../tests/loading.spec.ts) delays the fonts and an essay, then checks that the page stays still.
