/**
 * Core handling class for the Huffman Coding algorithm.
 * Encapsulates encoding and decoding logic, parsing, and tree generation.
 */
class HuffmanCore {
    /**
     * Iterates exactly once through the input text to build a frequency map of its characters.
     * Preserves insertion order and safely handles special characters by utilizing a JavaScript Map.
     * 
     * Time Complexity: O(n) where n is the length of the string `text` (single pass).
     * Space Complexity: O(k) where k is the number of unique characters in `text`.
     * 
     * @param {string} text - The input text to profile for character frequencies.
     * @returns {Map<string, number>} A Map mapping each distinct character to its frequency count.
     * @throws {Error} Throws if `text` is not a string or if it is an empty string.
     */
    static buildFrequencyMap(text) {
        // Step 1: Input Validation
        if (typeof text !== 'string') {
            throw new Error('Input validation failed: Expected a string type.');
        }
        
        if (text.length === 0) {
            throw new Error('Input validation failed: The text string cannot be empty.');
        }

        // Step 2: Initialize proper Map (avoids object prototype issues)
        const freqMap = new Map();

        // Step 3: O(n) single-pass iteration
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const currentFreq = freqMap.get(char) || 0;
            freqMap.set(char, currentFreq + 1);
        }

        return freqMap;
    }
}

// Optional support for CommonJS / Node.js if being tested/imported in a backend environment,
// otherwise relies on the global window context when loaded via a <script> tag natively.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HuffmanCore;
}
