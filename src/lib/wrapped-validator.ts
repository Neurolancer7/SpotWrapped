/**
 * Spotify JSON validation and inspection helpers
 */

export interface FileValidationResult {
    fileName: string;
    valid: boolean;
    size: number;
    firstChars?: string;
    errors: string[];
    warnings: string[];
    entryCount?: number;
}

/**
 * Inspect the first 200 characters to guess what went wrong
 */
function inspectContent(content: string, maxChars = 200): string {
    const snippet = content.slice(0, maxChars);
    
    if (snippet.startsWith('<!DOCTYPE')) return 'HTML (looks like error page)';
    if (snippet.startsWith('<html')) return 'HTML page content';
    if (snippet.startsWith('<?xml')) return 'XML file';
    if (snippet.includes('404') || snippet.includes('500')) return 'HTTP error page';
    if (snippet.match(/^{.*"error"/)) return 'JSON error object (not streaming history)';
    
    return `Unknown format: ${snippet.slice(0, 50)}...`;
}

/**
 * Validate and parse a single Spotify JSON file
 */
export function validateJsonFile(
    fileName: string,
    content: string
): FileValidationResult {
    const result: FileValidationResult = {
        fileName,
        valid: false,
        size: content.length,
        errors: [],
        warnings: [],
    };

    // Check for empty file
    if (content.trim().length === 0) {
        result.errors.push('File is empty');
        return result;
    }

    // Show first characters for error context
    result.firstChars = inspectContent(content);

    // Try to parse JSON
    let parsed: unknown;
    try {
        parsed = JSON.parse(content);
    } catch (err) {
        const error = err instanceof Error ? err.message : String(err);
        
        // Provide context
        if (error.includes('Unexpected token')) {
            const match = error.match(/at position (\d+)/);
            if (match) {
                const pos = parseInt(match[1], 10);
                const context = content.slice(Math.max(0, pos - 20), pos + 20);
                result.errors.push(
                    `Invalid JSON: ${error}\nContext: ...${context}...`
                );
            } else {
                result.errors.push(`Invalid JSON syntax: ${error}`);
            }
        } else if (error.includes('Unexpected end')) {
            result.errors.push(
                `Incomplete JSON: ${error} – file may have been cut off during download`
            );
        } else {
            result.errors.push(`JSON parse error: ${error}`);
        }

        result.errors.push(`Content preview: ${result.firstChars}`);
        return result;
    }

    // Check if it's an array
    if (!Array.isArray(parsed)) {
        if (typeof parsed === 'object' && parsed !== null) {
            result.errors.push(
                `Not a JSON array: root is an object. Spotify export should be an array of entries.`
            );
        } else {
            result.errors.push(
                `Not a JSON array: root type is ${typeof parsed}. Expected array of listening entries.`
            );
        }
        return result;
    }

    // Check if array is empty
    if (parsed.length === 0) {
        result.errors.push('JSON array is empty (no entries found)');
        return result;
    }

    // Validate first few entries have expected Spotify fields
    const firstEntry = parsed[0];
    if (typeof firstEntry !== 'object' || firstEntry === null) {
        result.errors.push(
            `Array contains non-objects: first element is ${typeof firstEntry}`
        );
        return result;
    }

    // Check for Spotify streaming history fields - MUST have these
    const requiredFields = ['master_metadata_track_name', 'master_metadata_album_artist_name', 'ms_played'];
    const hasRequiredFields = requiredFields.every((field) => field in firstEntry);

    if (!hasRequiredFields) {
        const missingFields = requiredFields.filter((field) => !(field in firstEntry));
        
        // Check if it might be Extended Streaming History (different format)
        if ('episode_name' in firstEntry || 'show_name' in firstEntry) {
            result.errors.push(
                `This appears to be a podcast/show history file, not music streaming history. Please use the standard streaming history file instead.`
            );
        } else if ('username' in firstEntry) {
            result.errors.push(
                `This appears to be Account data, not streaming history. Please export your streaming history from Spotify.`
            );
        } else {
            result.errors.push(
                `Missing required fields: ${missingFields.join(', ')}. This doesn't appear to be a Spotify streaming history file.`
            );
        }

        // Show what fields are actually present
        const actualFields = Object.keys(firstEntry).slice(0, 5);
        result.warnings.push(
            `Fields found in file: ${actualFields.join(', ')}${Object.keys(firstEntry).length > 5 ? '...' : ''}`
        );
        return result;
    }

    // Check for invalid data in required fields
    let hasValidEntries = false;
    for (let i = 0; i < Math.min(parsed.length, 10); i++) {
        const entry = parsed[i];
        if (typeof entry.ms_played === 'number' && entry.ms_played >= 0) {
            hasValidEntries = true;
            break;
        }
    }

    if (!hasValidEntries) {
        result.warnings.push(
            `ms_played field appears invalid or all values are negative/null in first 10 entries`
        );
    }

    // All checks passed
    result.valid = true;
    result.entryCount = parsed.length;

    return result;
}

/**
 * Validate multiple files and return comprehensive report
 */
export function validateMultipleFiles(
    files: Array<{ name: string; content: string }>
): {
    validFiles: FileValidationResult[];
    invalidFiles: FileValidationResult[];
    allErrors: string[];
    allWarnings: string[];
} {
    const validFiles: FileValidationResult[] = [];
    const invalidFiles: FileValidationResult[] = [];
    const allErrors: string[] = [];
    const allWarnings: string[] = [];

    for (const file of files) {
        const result = validateJsonFile(file.name, file.content);
        
        if (result.valid) {
            validFiles.push(result);
        } else {
            invalidFiles.push(result);
        }

        // Collect errors/warnings with file context
        result.errors.forEach((err) => {
            allErrors.push(`${file.name}: ${err}`);
        });
        result.warnings.forEach((warn) => {
            allWarnings.push(`${file.name}: ${warn}`);
        });
    }

    return {
        validFiles,
        invalidFiles,
        allErrors,
        allWarnings,
    };
}
