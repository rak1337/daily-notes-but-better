/**
 * Returns the canonical date for a configured daily-log heading.
 *
 * The calendar stores dates as YYYY-MM-DD internally, while users can choose
 * any Moment-compatible format for the heading that is written to their log.
 */
export function parseLogHeader(line: string, dateFormat: string): string | null {
    if (!line.startsWith('## ')) {
        return null;
    }

    // Files with Windows line endings leave a \r at the end of each line.
    const parsedDate = window.moment(line.slice(3).replace(/\r$/, ''), dateFormat, true);
    return parsedDate.isValid() ? parsedDate.format('YYYY-MM-DD') : null;
}

/** The date of a daily note, from its path below the notes folder without ".md", or null. */
export function parseNotePath(path: string, format: string): string | null {
    const date = window.moment(path, format, true);
    return date.isValid() ? date.format('YYYY-MM-DD') : null;
}
