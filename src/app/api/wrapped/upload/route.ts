import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { parseStreamingHistory, computeWrappedStats } from '@/lib/wrapped-processor';
import { validateMultipleFiles } from '@/lib/wrapped-validator';
import type { StreamingHistoryEntry, WrappedStats } from '@/types';

// File size limits
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB per file
const MAX_TOTAL_SIZE = 150 * 1024 * 1024; // 150MB total
const MAX_FILES = 10;

interface UploadResponse {
    success: boolean;
    message: string;
    errors: string[];
    warnings: string[];
    processedFiles: number;
    totalEntries: number;
    stats: WrappedStats | null;
    wrappedId?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse<UploadResponse>> {
    const errors: string[] = [];
    const warnings: string[] = [];
    let processedFiles = 0;
    let totalEntries = 0;
    let stats: WrappedStats | null = null;
    let wrappedId: string | undefined;

    try {
        // Check authentication
        const session = await getSession();
        if (!session) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Unauthorized',
                    errors: ['Not authenticated'],
                    warnings: [],
                    processedFiles: 0,
                    totalEntries: 0,
                    stats: null,
                },
                { status: 401 }
            );
        }

        const userId = session.user.id;
        console.log(`[Wrapped Upload] User: ${userId}`);

        // Parse FormData
        const formData = await request.formData();
        const fileList = formData.getAll('files') as File[];

        if (!fileList || fileList.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'No files provided',
                    errors: ['Please select at least one JSON file'],
                    warnings: [],
                    processedFiles: 0,
                    totalEntries: 0,
                    stats: null,
                },
                { status: 400 }
            );
        }

        // Validate file count
        if (fileList.length > MAX_FILES) {
            return NextResponse.json(
                {
                    success: false,
                    message: `Too many files: maximum ${MAX_FILES} files allowed`,
                    errors: [`You uploaded ${fileList.length} files but maximum is ${MAX_FILES}`],
                    warnings: [],
                    processedFiles: 0,
                    totalEntries: 0,
                    stats: null,
                },
                { status: 400 }
            );
        }

        // Validate file sizes
        let totalSize = 0;
        for (const file of fileList) {
            if (file.size > MAX_FILE_SIZE) {
                return NextResponse.json(
                    {
                        success: false,
                        message: `File too large: ${file.name}`,
                        errors: [
                            `File '${file.name}' is ${(file.size / 1024 / 1024).toFixed(2)}MB but maximum is ${MAX_FILE_SIZE / 1024 / 1024}MB`,
                        ],
                        warnings: [],
                        processedFiles: 0,
                        totalEntries: 0,
                        stats: null,
                    },
                    { status: 413 }
                );
            }
            totalSize += file.size;
        }

        if (totalSize > MAX_TOTAL_SIZE) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Total file size exceeds limit',
                    errors: [
                        `Total size ${(totalSize / 1024 / 1024).toFixed(2)}MB exceeds limit of ${MAX_TOTAL_SIZE / 1024 / 1024}MB`,
                    ],
                    warnings: [],
                    processedFiles: 0,
                    totalEntries: 0,
                    stats: null,
                },
                { status: 413 }
            );
        }

        console.log(`[Wrapped Upload] Processing ${fileList.length} file(s)`);

        // Read and validate all files
        const fileData: Array<{ name: string; content: string; file: File }> = [];
        for (const file of fileList) {
            try {
                const text = await file.text();
                fileData.push({ name: file.name, content: text, file });
                console.log(`[Wrapped Upload] Read file: ${file.name} (${text.length} bytes)`);
            } catch (err) {
                const errMsg = err instanceof Error ? err.message : String(err);
                errors.push(
                    `Failed to read file '${file.name}': ${errMsg}`
                );
                console.error(`[Wrapped Upload] Error reading ${file.name}:`, err);
            }
        }

        if (fileData.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Could not read any files',
                    errors,
                    warnings,
                    processedFiles: 0,
                    totalEntries: 0,
                    stats: null,
                },
                { status: 400 }
            );
        }

        // Validate JSON structure
        const files = fileData.map((f) => ({ name: f.name, content: f.content }));
        const validationResult = validateMultipleFiles(files);

        processedFiles = validationResult.validFiles.length;
        errors.push(...validationResult.allErrors);
        warnings.push(...validationResult.allWarnings);

        console.log(`[Wrapped Upload] Validation: ${processedFiles} valid, ${validationResult.invalidFiles.length} invalid`);
        validationResult.invalidFiles.forEach((f) => {
            console.error(`[Wrapped Upload] Invalid file: ${f.fileName}`, f.errors);
        });

        // If no valid files, bail out
        if (processedFiles === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'No valid JSON files found',
                    errors,
                    warnings,
                    processedFiles: 0,
                    totalEntries: 0,
                    stats: null,
                },
                { status: 400 }
            );
        }

        // Parse and combine valid files
        const allEntries: StreamingHistoryEntry[] = [];
        for (const validFile of validationResult.validFiles) {
            const fileContent = fileData.find((f) => f.name === validFile.fileName);
            if (!fileContent) continue;

            try {
                const entries = parseStreamingHistory(fileContent.content);
                allEntries.push(...entries);
                console.log(
                    `[Wrapped Upload] Parsed ${entries.length} entries from ${validFile.fileName}`
                );
            } catch (err) {
                const errMsg = err instanceof Error ? err.message : String(err);
                errors.push(
                    `Failed to parse '${validFile.fileName}': ${errMsg}`
                );
                console.error(`[Wrapped Upload] Parse error in ${validFile.fileName}:`, err);
            }
        }

        totalEntries = allEntries.length;
        console.log(`[Wrapped Upload] Total entries combined: ${totalEntries}`);

        if (totalEntries === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'No valid listening entries found after filtering',
                    errors: [
                        ...errors,
                        'No entries matched the required format (may have skipped podcasts or entries with < 30s play time)',
                    ],
                    warnings,
                    processedFiles,
                    totalEntries: 0,
                    stats: null,
                },
                { status: 400 }
            );
        }

        // Compute wrapped stats
        stats = computeWrappedStats(allEntries);
        console.log(`[Wrapped Upload] Stats computed:`, {
            totalMinutes: stats.totalMinutes,
            totalSongs: stats.totalSongsPlayed,
            topArtistsCount: stats.topArtists.length,
            topTracksCount: stats.topTracks.length,
        });

        // Upsert wrapped record
        const wrapped = await prisma.wrapped.upsert({
            where: {
                userId_year: {
                    userId,
                    year: stats.year,
                },
            },
            update: {
                stats: JSON.stringify(stats),
                updatedAt: new Date(),
            },
            create: {
                userId,
                year: stats.year,
                stats: JSON.stringify(stats),
            },
        });

        wrappedId = wrapped.id;
        console.log(`[Wrapped Upload] Wrapped record saved: ${wrappedId}`);

        return NextResponse.json({
            success: true,
            message: `Successfully processed ${processedFiles} file(s) with ${totalEntries} entries`,
            errors,
            warnings,
            processedFiles,
            totalEntries,
            stats,
            wrappedId,
        });
    } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        const stack = err instanceof Error ? err.stack : '';
        
        console.error('[Wrapped Upload] Fatal error:', errMsg);
        console.error('[Wrapped Upload] Stack:', stack);

        errors.push(`Server error: ${errMsg}`);

        return NextResponse.json(
            {
                success: false,
                message: 'Upload failed due to server error',
                errors,
                warnings,
                processedFiles,
                totalEntries,
                stats: null,
            },
            { status: 500 }
        );
    }
}

