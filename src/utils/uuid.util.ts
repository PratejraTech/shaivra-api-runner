import { v4 as uuidv4 } from "uuid";

/**
 * UUID utility
 * Generates UUID v4 identifiers
 */
export function generateUUID(): string {
  return uuidv4();
}

export default generateUUID;
