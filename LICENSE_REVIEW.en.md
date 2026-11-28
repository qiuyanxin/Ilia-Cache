# License review

[简体中文](./LICENSE_REVIEW.md) · **English** · [Italiano](./LICENSE_REVIEW.it.md)

This repository snapshot from 2026-11-22 records what may be redistributed with the open-source repository. It serves as a distribution reference only. Check for separate permission to copy and redistribute an entire library, including libraries that are free to use.

## Disputed licenses and items that need individual verification

| Type | Count | Assessment | Current handling |
| --- | ---: | --- | --- |
| MIT + Commons Clause | 429 | Commons Clause prohibits selling the software itself. Free redistribution remains subject to the other terms of the license. The OSI does not recognize it as an open-source license. This project's local rules also prohibit publishing the aggregated React Bits source library. | Publish only the index, prompts, source attribution, and previews. Keep the source code out of Git. |
| Transitions.dev licensing conflict | 33 | The root `LICENSE` is MIT, while its Skill metadata prohibits redistribution of the entire library. The two statements conflict and require clarification. | Publish only metadata and source links until the original author clarifies the conflict. |
| `unknown` | 89 | Licenses remain unverified, including multiple third-party sources indexed by DesignBookmark. Verify the license with the original author. | Withhold public source bundles. Consult the primary source for its license before using the material. |
| Attribution required, no uniform license | 18 | Explicit redistribution permission covering both code and media is missing. | Keep only reference information, attribution, and prompts. |
| Community submissions, user-supplied HTML, and design references | Several | Attribution alone does not grant redistribution rights. Images, fonts, and brand marks may carry separate rights. | Withhold original images, reference videos, and unauthorized source code from publication. |
| LeiBox attribution records | A few | Some entries link only to LeiBox notices and require further tracing to the primary source. | Keep primary-source fields and verify redistribution permission for each entry. |

## Materials currently cleared for distribution with the repository

- **20 original Ilia animations**. The author's handoff permits use, modification, and publication. Each source bundle preserves the authorization and provenance. The public mask reveal demo uses CSS-drawn grayscale mountains and retains the animation and prompt from the author's handoff.
- **240 Motion Prompt entries**. The MIT LICENSE is preserved. Prompts, previews, and source bundles can ship with the repository.
- The Kokonut UI Stack Panel preview uses a verified MIT source revision. It retains the author credit and notices for the upstream source and its dependencies. Install the component through the official Kokonut UI registry. [Preview source and license](./scripts/preview-fixtures/kokonut-stack-panel/UPSTREAM.md)
- Verify public previews individually. Motion Prompt's Canvas previews retain the upstream license. Verified style images and React Bits Shape Grid use images hosted by the original creators. Embed SmoothUI only when the original component documentation provides a dedicated embed URL and it works in the browser sandbox. Source-code licenses remain in force for components with official preview links.
- The few components individually marked MIT may be distributed with their complete copyright notices and dependency licenses.
- For dependencies under Apache-2.0, SIL OFL, ISC, and similar licenses, retain the applicable NOTICE files and font licenses. Verify the license for the component as a whole separately.

## Publication rules

1. Check the primary source and credit the original author.
2. Withhold source code and original media by default until permission is clear.
3. Verify separate rights for images, videos, fonts, and brand marks.
4. The public repository can keep indexes, descriptions, original links, and prompts written for this project. Leave restricted materials with the source publisher.
