/**
 * Error response schema for OpenAPI documentation
 */
export interface ErrorResponse {
  /** Error message */
  message: string;
  /** HTTP status code */
  statusCode: number;
  /** Additional error details */
  details?: Record<string, unknown>;
}
