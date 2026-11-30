type PageIdentity = { id: string; name?: string; title?: string; originalName?: string; sourcePageUrl?: string; primarySourceUrl?: string; url: string; sourceCodeUrl?: string; primarySourceAuthor?: string; sourceAuthor?: string };
export function renderPageHandoff(row: PageIdentity, locale: string, options?: { showSource?: boolean }): string;
export function pageHandoff(row: PageIdentity, locale?: string): { prompt: string; sourceUrl: string; archiveUrl: string; file: null | { repo?: string; revision: string; file: string; code?: string; codeUrl?: string; notesUrl?: string; demoUrl?: string; license: string } };
export function verifiedPagePreview(row: PageIdentity): string;
