/** Reads JSON that may open with a byte order mark, as some Windows editors save it. */
export const parseJson = (text: string): unknown => JSON.parse(text.replace(/^\uFEFF/, ''))
