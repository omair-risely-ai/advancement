/**
 * Utility functions for the Risely University SDK
 */

/**
 * Safely converts any value to a displayable string
 * Handles null, undefined, objects, arrays, and other types gracefully
 *
 * @param value - The value to convert to a string
 * @returns A safe string representation of the value
 */
export function getValidContent(value: any): string {
  // Handle null and undefined
  if (value === null || value === undefined) {
    return 'N/A';
  }

  // Handle empty strings
  if (value === '') {
    return 'N/A';
  }

  // Handle booleans
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  // Handle numbers
  if (typeof value === 'number') {
    return value.toString();
  }

  // Handle arrays
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return 'N/A';
    }
    return value.map(item => getValidContent(item)).join(', ');
  }

  // Handle objects
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }

  // Handle functions
  if (typeof value === 'function') {
    return 'N/A';
  }

  // Handle symbols
  if (typeof value === 'symbol') {
    return value.toString();
  }

  // Default: convert to string
  try {
    return String(value);
  } catch {
    return 'N/A';
  }
}
