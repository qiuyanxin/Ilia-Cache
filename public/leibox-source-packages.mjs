// Framework files individually reviewed against LeiBox’s package and redistribution manifests.
const ports = [
  ["ai-generating", "AiImageGeneration", "https://github.com/leishifu666/LeiBox", "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."],
  ["ascii-sharks", "AsciiSharks", "https://x.com/stackedlol/status/2112257760628986188/video/1", "MIT License, Copyright (c) 2026 drewdi; full notice retained in the vendored source and every generated engine/HTML. Geist fonts retain their OFL notice, Lucide controls their ISC notice. Original video and raw reference frames remain internal."],
  ["blue-fluted-glass", "BlueFlutedGlass", "https://x.com/sashabirukoff/status/2113002960892649916/video/1", "Original design/source license not supplied or verified; no original code or video is included in the component package."],
  ["bouncy-access", "BouncyAccessRequest", "https://github.com/leishifu666/LeiBox", "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."],
  ["bounding-box-resize", "BoundingBoxResize", "https://x.com/azlenelza/status/2106600214593462393/video/1", "Original design license not supplied or independently verified; the video is retained only for internal comparison."],
  ["brand-line-cards", "BrandLineCards", "https://x.com/ianneo_ai/status/2112718197690691657/video/1", "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."],
  ["cosmic-panels", "CosmicPanels", "https://x.com/acream_1/status/2113235166453964924/video/1", "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."],
  ["dot-matrix-trio", "DotMatrixTrio", "https://x.com/chalaska/status/2096917032621199665/video/1", "Original design, Circuit brand and artwork license not verified. Reference media is retained only as internal evidence; no original artwork, font or source code is included."],
  ["elastic-panel-resize", "ElasticPanelResize", "https://x.com/alvish/status/2111084319716647114/video/1", "Reference design license not supplied or independently verified; the original video and source are not redistributed."],
  ["folded-emoji-scroll", "FoldedEmojiScroll", "https://x.com/enesozturkdev/status/2115816197266477213/video/1", "Original design/source license not supplied or independently verified. No original video, screenshots, Apple emoji artwork or proprietary font files are redistributed. Embedded Inter retains its OFL notice; Unicode emoji are rendered by installed system fonts."],
  ["galaxy-effort-slider", "GalaxyEffortSlider", "https://x.com/ozzyxs1a/status/2107523169649389677/video/1", "Original design/source license not supplied or independently verified. The reference video is retained for internal comparison only."],
  ["glass-tab-menu", "GlassTabMenu", "https://x.com/SolutionB2u/status/2113575003341881728/video/1", "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."],
  ["gradient-cover-wall", "GradientCoverWall", "https://github.com/leishifu666/LeiBox", "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."],
  ["hammerhead-chart", "HammerheadChart", "https://x.com/stackedlol/status/2113757384656974179/video/1", "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."],
  ["pixel-toggle", "PixelToggle", "https://x.com/kaolti/status/2119151022014894260", "The original design and supplied HTML had no verified redistribution license. The downloadable HTML and framework packages contain the LeiBox reimplementation."],
  ["sailing-toc", "SailingToc", "https://x.com/emirayaz/status/2113414926911881647/video/1", "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."],
  ["selection-flower", "SelectionFlower", "https://x.com/omer_assa/status/2083862523640496179/video/1", "Original design/source license not supplied or independently verified. Reference footage is internal evidence only; no original source, font files or vector artwork are redistributed."],
  ["shader-flood", "ShaderFlood", "https://x.com/Ashishgogula/status/2111150387227156670/video/1", "Original design rights remain with Ashish Gogula / Planes. Pro source is not included or accessed; no redistribution permission is claimed. Independently authored rendering and lifecycle. Lucide icons retain their ISC notice. Reference video and extracted frames stay internal."],
  ["soft-action-wheel", "SoftActionWheel", "https://x.com/withAnimationUI/status/2110643020890849625/video/1", "Original design license not supplied or independently verified; the reference video is retained only for internal comparison."],
  ["stacked-metadata", "StackedMetadata", "https://x.com/gabriell_lab/status/2117611847805272267/video/1", "Design reference by Gabriel; no author code or redistribution permission is claimed. Independently written DOM/CSS implementation. Lucide icons retain ISC and embedded Inter retains OFL. Original footage and extracted frames stay internal."],
  ["staggered-radial-menu", "StaggeredRadialMenu", "https://x.com/nitishkmrk/status/2110936271078281321/video/1", "Original design license not verified; attribution does not grant redistribution rights to original assets."],
  ["thinking-particles", "ThinkingParticles", "https://x.com/shridharathi/status/2113255894423158914/video/1", "Retain source notices and design-reference attribution; no blanket license is assigned by the catalog."],
  ["transfer-glow", "TransferGlow", "https://x.com/gabriell_lab/status/2117982465415389633/video/1", "Design reference by Gabriel; no author code or redistribution permission is claimed. Independently written DOM/Canvas2D implementation. Lucide icons retain ISC and embedded Inter retains OFL. Original clip and extracted frames remain internal."],
];

export const leiboxPorts = new Map(ports.map(([slug, component, source, license]) => {
  const id = 'leibox-' + slug;
  const url = '/component-public-previews/leibox/' + slug + '.html';
  const entry = component + '.ts';
  const files = [entry, component + 'Engine.js', 'motion-runtime.ts', component + 'Engine.d.ts', 'LICENSE', 'ORIGIN.json', 'USAGE.md'];
  return [id, { slug, component, entry, files, license, source, url }];
}));
