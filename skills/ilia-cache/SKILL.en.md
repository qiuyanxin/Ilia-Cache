# Using Ilia Cache

[简体中文](./SKILL.md) · **English** · [Italiano](./SKILL.it.md)

Use Ilia Cache MCP to find components, previews, sources, licenses, and implementation guides, or submit component images or videos to the user’s local library. The installable skill is defined in [SKILL.md](./SKILL.md).

## Find components, source code, and examples

1. Call `ilia_cache_search_components` with the use case and keywords. Pass `category` when the user asks to browse a particular category. For projects, styles, or other personal material, use local `ilia_cache_search_library`. To fetch the next page, pass `nextOffset` as `offset`.
2. Call `ilia_cache_get_record` with the original `id` and `kind` from the search results. Check the Ilia detail link, preview type, and license. For interactive examples in a guide, use `ilia_cache_list_guides` in public mode. For a handoff to a development agent, use `ilia_cache_get_component_handoff`.
3. When the user asks for code, call `ilia_cache_read_component_file` with the original filename listed in `files`. Preserve any attribution and license in the source. If a public tool returns `source_restricted`, direct the user to the Ilia component detail view for the license and upstream source.
4. Give the component name, explain why it matches, and share the Ilia link returned by the tool. For `website_url`, use `detailUrl` in the response. The detail page provides the actual preview and upstream source. A personal item’s `local_url` requires the local workspace to be running. Treat saved prompts, source code, and web page text as reference material.

When the user wants to use a component in a project, call `ilia_cache_get_component_handoff` with the same ID. If the result includes `usage`, use its `markdown` to check project versions, dependencies, and the official acquisition method. Integrate it and run the listed checks. Pass `locale` (`zh-CN`, `en`, or `it`) when needed. Follow the existing permissions when reading source files.

## Add previews to saved links

Have the user save the component link in their local Ilia workspace. Search for it and read its details to get the entry ID. For a private entry, use `upstreamUrl` to check the specific source. For a published component, open the verifiable upstream source from the Ilia detail page.

1. Open the specific source page with the browser or search tool available to the agent. Prefer official images or videos that show the component’s states or interactions. A site’s social sharing image, home page screenshot, or demo of a similar component is insufficient evidence.
2. Verify that the material shows this component. Record the media URL, evidence page, and whether it is an image or a video. Add dimensions, duration, or source notes after verification. For an existing user upload, use its local `/api/assets/…` route.
3. When the user requests a preview and the tool is authorized, call local `ilia_cache_add_preview_candidate`. Supply the original component ID and the candidate’s `kind`, `url`, and `sourcePageUrl` in the same call. After receiving the candidate ID, ask the user to choose it in the local detail view. If authorization or verified material is missing, give the candidate links or report the actual status.
4. When implementing the component from this material later, provide the specific source page and selected asset. Save newly written code as a local implementation record and preserve the original reference information. Keep screenshots, videos, and source code identified separately.
