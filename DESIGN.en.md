# Ilia Design Language

[简体中文](./DESIGN.md) · **English** · [Italiano](./DESIGN.it.md)

These guidelines apply to the website interface. Third-party components in the collection follow their own design. Reuse the tokens and components below when building a page.

## 1. Design principles

- Put content first. Show what users can find and what they can do next.
- Let each label do its job. Use subtitles, hints and footnotes only when they add information.
- Keep the layout calm and well structured. Use consistent spacing to establish hierarchy.
- Use the same height, type size, icon and corner radius for actions of equal importance.
- Show images and videos at their original aspect ratio, with their frames sized to fit.
- Use motion to explain state. Entry, hover and transitions can animate. Keep content still while users read.

### Comparing a redesign with the original

1. Before prototyping, changing a UI or explaining a design choice, open the original version. Record the route, viewport, theme and key actions. Check computed styles on the actual controls. For example, the theme overrides `--green` in the [workbench stylesheet](./public/global.css) with a gray value.
2. Preserve the interface and actions outside the requested scope. The workbench uses vertical navigation on the left on desktop and compact navigation on narrow screens. Distinguish global navigation from list filters. Keep the original available when exploring alternatives and describe their impact.
3. Compare screenshots under matching conditions with navigation and adjacent content visible. Exercise affected actions. Distinguish existing behavior, explicit requirements, proposals and prototype omissions. Restore unintended changes or present them separately as alternatives. Cite evidence when attributing design decisions.

## 2. Typography

Use `Inter, -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif` for the interface.

| Level | CSS token | Size | Use |
| --- | --- | --- | --- |
| Supporting | `--font-xs` | 10px | Counts, labels, sources |
| Small | `--font-sm` | 12px | Buttons, descriptions, metadata |
| Body | `--font-md` | 14px | Card titles, input text |
| Subheading | `--font-lg` | 20px | Dialog and section headings |
| Page heading | `--font-title` | 32px | The single H1 on each page |
| Home heading | `--font-hero` | 34–54px | The home page's main purpose, stated once |

Use a line height of 1.7 for body text and 1.6 for descriptions. Use weight 600 for page headings and up to 500 for body text. Use Chinese text or standard English capitalization for headings in the Chinese interface.

## 3. Spacing

The base unit is 4px. Use the scale `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64`.

| Elements | Space |
| --- | --- |
| Page heading to first control | 24px |
| Page heading area to the content below | 32px |
| Dialog heading to tabs or media | 20px |
| Tab bar to body | 20px |
| Card media to title | 16px |
| Media in a masonry layout | 10px |
| Related buttons | 8px |

## 4. Buttons and inputs

| Control | Height | Horizontal padding | Corner radius | Type size |
| --- | --- | --- | --- | --- |
| Primary page button | 40px | 14px | 11px | 12px |
| Standard button | 40px | 14px | 11px | 12px |
| Compact icon button | 32px | 0 | 9px | Icon only |
| Input field | 42–44px | 14px | 14px | 13px |

Give each page a single visually dominant primary button. Use the same size for the actions that add a component, page, style, asset or font.

### Card shortcuts

- Add to selection and Favorite share `.card-action`. Use 34 × 34px buttons, 16 × 16px icons and a 10px corner radius.
- Place the buttons 8px from the right and bottom edges of the preview. When both are present, put Add to selection on the left and Favorite on the right, with a 6px gap.
- Show shortcuts on hover and keyboard focus. Provide tappable controls on touchscreens. Use an outlined or filled heart for the favorite state and a plus or check mark for the selection state.
- Place delete and remove controls at the left of the bottom action bar in the record details or edit dialog. Reserve card shortcuts for actions such as previewing, selecting and favoriting.

### Collection details and edit dialogs

- Place the heading at the top left and the close control at the top right. Put media and prompts in content tabs and place action buttons on a separate row.
- Place Add asset on the right of the media toolbar. Use secondary buttons for editing details, adding to a project and opening a source.
- Put file and folder pickers under the related fields. Put Save on the right below the divider. Place Remove on the left and group supporting actions such as Copy and Study with the primary action.
- Use `.dialog-actions` for the bottom action bar. Buttons are at least 42px tall with 14px horizontal padding. Allow wrapping on narrow screens and keep the main action right-aligned.
- Use the motion library's command button press feedback for primary actions such as Save and Submit. Reuse `MOTION.commandPress` with `bindButtonPress` (stiffness 520, damping 34, mass 0.6). Scale to 97% while pressed and return to full size on release. Support keyboard input and skip scaling when reduced motion is enabled.

## 5. Icons

| Icon | Size |
| --- | --- |
| Default action icon | 16 × 16px |
| Navigation icon | 18 × 18px |
| Compact button icon | 14 × 14px |
| Empty-state icon | 24–32px |

Use an outline style with a consistent stroke width of 1.8. Keep filled states consistent with this style. Leave 7px between an icon and its text. Give icon-only buttons an `aria-label`.

## 6. Corner radii and borders

- Inputs and standard buttons use 11–14px.
- Images and asset cards use 14px.
- Content cards use 16px.
- Large dialogs use 20px.
- Use a 1px `var(--line)` border. Reserve shadows for floating layers and interactive cards.

## 7. Page structure

Use this order for standard pages. Place the heading and page actions first, followed by search or category filters, then the content.

- Use a single 32px H1 per page.
- Put the add button to the right of the heading. It can wrap to a new line on mobile at the same height.
- In dialogs, put the heading first, add 20px of space, then show tabs or media and finish with actions.
- Use empty states to tell users what to do next.

## 8. Images, videos and masonry layouts

- Preserve the original aspect ratio with `width: 100%; height: auto; object-fit: contain`.
- Use five columns for aesthetic assets on desktop, three on narrow screens and two on phones.
- Use three columns in style details. Stack assets using their natural heights.
- Keep 10px between asset cards. Let portrait and landscape items set their own heights.
- Place assets next to each other in the layout. Keep headings, controls and descriptions outside the media itself.

## 9. Motion and accessibility

- Use 180ms for ordinary state changes and at most 220ms for card movement.
- Respect `prefers-reduced-motion` by disabling continuous rotation, pulsing and autoplay.
- Keep a visible `:focus-visible` style for every button, link and input.
- Mark decorative animations with `aria-hidden="true"`.

## 10. New page checklist

- The add button is 40px tall with 12px text and a 16px icon.
- There is at least 24px between the page heading and the content.
- There is at least 20px between the dialog heading and the media.
- Images keep their original proportions and fill their own frames.
- The page reuses the existing color, type, radius and spacing tokens.
- Keyboard focus and reduced-motion preferences work as intended.
