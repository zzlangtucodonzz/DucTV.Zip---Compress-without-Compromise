/**
 * Represents a node in the Huffman Tree.
 */
class HuffmanNode {
    /**
     * @param {string|null} char - The character this node represents (null for internal nodes).
     * @param {number} freq - The frequency of the character or sum of children's frequencies.
     * @param {HuffmanNode|null} left - Left child node.
     * @param {HuffmanNode|null} right - Right child node.
     */
    constructor(char, freq, left = null, right = null) {
        this.char = char;
        this.freq = freq;
        this.left = left;
        this.right = right;
    }
}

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

    /**
     * Builds the Huffman Tree using a sorted array as a pragmatic priority queue.
     * 
     * @param {Map<string, number>} frequencyMap - The character frequency map from step 2.1.
     * @returns {HuffmanNode} The root node of the constructed Huffman Tree.
     * @throws {Error} If the frequency map is missing or empty.
     */
    static buildTree(frequencyMap) {
        if (!frequencyMap || frequencyMap.size === 0) {
            throw new Error('Frequency map cannot be empty');
        }

        // Convert the frequencyMap into an array of leaf HuffmanNodes
        const nodes = [];
        for (const [char, freq] of frequencyMap.entries()) {
            nodes.push(new HuffmanNode(char, freq));
        }

        // Edge Case: Handle text with only one unique character (e.g., "aaaaa")
        if (nodes.length === 1) {
            // Create a dummy root node above the single character to maintain tree structure
            const singleNode = nodes[0];
            return new HuffmanNode(null, singleNode.freq, singleNode, null);
        }

        // Optimization: Sort in descending order initially.
        // This allows using .pop() to efficiently extract the lowest frequency nodes in O(1) time.
        nodes.sort((a, b) => b.freq - a.freq);

        // Build the tree
        while (nodes.length > 1) {
            // .pop() the two nodes with the lowest frequencies
            const leftNode = nodes.pop();
            const rightNode = nodes.pop();

            // Create a new parent node
            const parentFreq = leftNode.freq + rightNode.freq;
            const parentNode = new HuffmanNode(null, parentFreq, leftNode, rightNode);

            // Push the new parent node back into the array
            nodes.push(parentNode);

            // Re-sort the array in descending order to maintain the priority queue order
            nodes.sort((a, b) => b.freq - a.freq);
        }

        // The final remaining node is the Root of the Huffman Tree
        return nodes[0];
    }

    /**
     * Generates a Dictionary mapping characters to their Huffman binary codes via DFS traversal.
     * Uses Object.create(null) for the dictionary to prevent prototype pollution 
     * (e.g., if the text contains "__proto__" or "toString").
     * 
     * @param {HuffmanNode|null} rootNode - The root node of the Huffman Tree.
     * @returns {Object} A pure dictionary mapping characters to binary bit-paths.
     */
    static generateEncodingTable(rootNode) {
        // Create an object without a prototype to avoid collision with standard object properties
        const encodingTable = Object.create(null);

        // Edge Case: Empty file / no tree
        if (!rootNode) return encodingTable;

        // Edge Case: Single node tree without a dummy root
        if (rootNode.left === null && rootNode.right === null && rootNode.char !== null) {
            encodingTable[rootNode.char] = '0';
            return encodingTable;
        }

        // Depth-First Search helper function
        function dfs(node, currentPath) {
            if (!node) return;

            // Base case: Leaf node reached
            if (node.left === null && node.right === null && node.char !== null) {
                encodingTable[node.char] = currentPath;
                return;
            }

            // Traverse left branch (append '0')
            if (node.left) {
                dfs(node.left, currentPath + '0');
            }
            
            // Traverse right branch (append '1')
            if (node.right) {
                dfs(node.right, currentPath + '1');
            }
        }

        // Initiate DFS from the root with an empty path
        dfs(rootNode, '');

        return encodingTable;
    }
}

// Optional support for CommonJS / Node.js if being tested/imported in a backend environment,
// otherwise relies on the global window context when loaded via a <script> tag natively.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HuffmanCore;
}
