/**
 * Normalizes errors from Internet Computer agent calls into structured, actionable information.
 * Extracts safe error details for logging without exposing sensitive information.
 */

interface NormalizedError {
  message: string;
  metadata: {
    rejectCode?: number;
    rejectMessage?: string;
    errorType?: string;
    [key: string]: unknown;
  };
}

export function normalizeIcError(error: unknown): NormalizedError {
  const metadata: NormalizedError['metadata'] = {};

  // Extract basic error message
  let message = 'An unknown error occurred';
  
  if (error instanceof Error) {
    message = error.message;
    metadata.errorType = error.constructor.name;
  } else if (typeof error === 'string') {
    message = error;
  } else if (error && typeof error === 'object') {
    // Try to extract message from various error shapes
    const errorObj = error as Record<string, unknown>;
    
    if ('message' in errorObj && typeof errorObj.message === 'string') {
      message = errorObj.message;
    }
    
    // Extract reject code and message (common in IC agent errors)
    if ('reject_code' in errorObj && typeof errorObj.reject_code === 'number') {
      metadata.rejectCode = errorObj.reject_code;
    }
    
    if ('reject_message' in errorObj && typeof errorObj.reject_message === 'string') {
      metadata.rejectMessage = errorObj.reject_message;
    }
    
    // Extract any other relevant metadata (excluding sensitive fields)
    const safeKeys = ['code', 'status', 'statusText', 'type', 'name'];
    for (const key of safeKeys) {
      if (key in errorObj && errorObj[key] !== undefined) {
        metadata[key] = errorObj[key];
      }
    }
  }

  return {
    message,
    metadata
  };
}

/**
 * Logs a structured error to the console with all available diagnostic information.
 */
export function logStructuredError(context: string, error: unknown): void {
  const normalized = normalizeIcError(error);
  
  console.error(`[${context}] Error occurred:`, {
    message: normalized.message,
    metadata: normalized.metadata,
    originalError: error
  });
}
