/**
 * Script logic to handle drag and drop interactions and UI flow simulations.
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const compressDrop = document.getElementById('compress-drop');
    const decompressDrop = document.getElementById('decompress-drop');
    
    const compressFileInput = document.getElementById('compress-file');
    const decompressFileInput = document.getElementById('decompress-file');
    
    const btnCompress = document.getElementById('btn-compress');
    const btnDecompress = document.getElementById('btn-decompress');
    
    const resultsPanel = document.getElementById('results-panel');
    const logToggle = document.getElementById('log-toggle');
    const logPanel = document.getElementById('log-panel');
    
    // Explicit Button Clicks mapped to File Inputs
    btnCompress.addEventListener('click', (e) => {
        e.stopPropagation(); // prevent card click bubbling
        compressFileInput.click();
    });

    btnDecompress.addEventListener('click', (e) => {
        e.stopPropagation();
        decompressFileInput.click();
    });

    // Setup Drag & Drop Handlers for both zones
    setupDragAndDrop(compressDrop, compressFileInput, 'compress');
    setupDragAndDrop(decompressDrop, decompressFileInput, 'decompress');

    /**
     * Initializes drag-and-drop event listeners on a given drop area.
     * @param {HTMLElement} dropArea - The div element representing the drop zone.
     * @param {HTMLInputElement} fileInput - The hidden file input associated with the drop zone.
     * @param {string} type - 'compress' or 'decompress'.
     */
    function setupDragAndDrop(dropArea, fileInput, type) {
        // Prevent default browser behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, preventDefaults, false);
            document.body.addEventListener(eventName, preventDefaults, false);
        });

        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }

        // Add visual cues on hover
        ['dragenter', 'dragover'].forEach(eventName => {
            dropArea.addEventListener(eventName, () => {
                dropArea.classList.add('dragover');
            }, false);
        });

        // Remove visual cues on exit
        ['dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, () => {
                dropArea.classList.remove('dragover');
            }, false);
        });

        // Handle File Drop
        dropArea.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            handleFiles(files, type);
        }, false);

        // Handle File Selection via Browse Button
        fileInput.addEventListener('change', function() {
            handleFiles(this.files, type);
        });
    }

    /**
     * Entry point to handle the files arrays.
     * @param {FileList} files - List of selected files.
     * @param {string} type - Flow type.
     */
    async function handleFiles(files, type) {
        if (files.length === 0) return;
        
        // Single file processing: Extract the first File object uploaded
        const file = files[0];
        
        // Validation check for correct extensions
        const fileExt = file.name.split('.').pop().toLowerCase();
        
        try {
            if (type === 'compress') {
                if (fileExt !== 'txt') {
                    alert('Error: Please select a valid .txt file for compression. Invalid format rejected.');
                    return; // Reject the file
                }
                
                // Read as text
                const textContent = await readFileContent(file, 'text');
                console.log('Successfully read .txt file, length:', textContent.length);
                
                simulateProcess(file, type);
            } else if (type === 'decompress') {
                if (fileExt !== 'huff') {
                    alert('Error: Please select a valid .huff file for decompression. Invalid format rejected.');
                    return; // Reject the file
                }
                
                // Read as ArrayBuffer
                const arrayBuffer = await readFileContent(file, 'arrayBuffer');
                console.log('Successfully read .huff file, byteLength:', arrayBuffer.byteLength);
                
                simulateProcess(file, type);
            } else {
                alert('Unsupported operation.');
            }
        } catch (error) {
            console.error('File reading error:', error);
            alert('Failed to read the file.');
        }
    }

    /**
     * Wraps the FileReader API inside a Promise to enable async/await usage.
     * @param {File} file - The file to be read.
     * @param {string} method - The reading method ('text' or 'arrayBuffer').
     * @returns {Promise<string|ArrayBuffer>}
     */
    function readFileContent(file, method) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            // When reading completes successfully
            reader.onload = (e) => resolve(e.target.result);

            // Basic error handling for file reading
            reader.onerror = (e) => reject(e.target.error || new Error('FileReader encountered an error'));

            // Check file type to use correct reading method
            if (method === 'text') {
                reader.readAsText(file);
            } else if (method === 'arrayBuffer') {
                reader.readAsArrayBuffer(file);
            } else {
                reject(new Error('Unsupported read method'));
            }
        });
    }

    /**
     * Simulates processing time for the UI.
     * @param {File} file - The file being analyzed.
     * @param {string} type - Flow type.
     */
    function simulateProcess(file, type) {
        // Select the button based on context to show loading spinner
        const btn = type === 'compress' ? btnCompress : btnDecompress;
        
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
        btn.disabled = true;
        
        // Simulate a 1.5s computation time for Huffman logic
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
            showResults(file, type);
        }, 1500);
    }

    /**
     * Updates and displays the Results & Analytics Panel.
     * @param {File} file - Processing file.
     * @param {string} type - Flow type.
     */
    function showResults(file, type) {
        // Ensure panel is visible
        resultsPanel.classList.remove('hidden');
        
        // Smooth scroll natively into view
        resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Setup Metrics references
        const origSizeEl = document.getElementById('orig-size');
        const compSizeEl = document.getElementById('comp-size');
        const compRatioEl = document.getElementById('comp-ratio');
        
        // Fake logic simulation: File size representations
        if (type === 'compress') {
            // Using actual file size if possible, or mock
            const originalMB = (file.size / (1024 * 1024)).toFixed(2);
            const verifiedOrigMB = originalMB > 0.01 ? originalMB : (Math.random() * 2 + 0.5).toFixed(2);
            
            // Randomize a compressed saving roughly between 30% and 60%
            const compressedMB = (verifiedOrigMB * (Math.random() * 0.3 + 0.4)).toFixed(2);
            const ratio = Math.round((1 - (compressedMB / verifiedOrigMB)) * 100);
            
            origSizeEl.textContent = `${verifiedOrigMB} MB`;
            compSizeEl.textContent = `${compressedMB} MB`;
            compRatioEl.textContent = `Saved ${ratio}%!`;
            compRatioEl.style.color = "var(--neon-green)";
            
        } else if (type === 'decompress') {
            // Reversing logic for decompression UX
            const compressedMB = (file.size / (1024 * 1024)).toFixed(2);
            const verifiedCompMB = compressedMB > 0.01 ? compressedMB : (Math.random() * 1 + 0.1).toFixed(2);
            
            const originalMB = (verifiedCompMB / (Math.random() * 0.3 + 0.4)).toFixed(2);
            
            origSizeEl.textContent = `${verifiedCompMB} MB (Huff)`;
            compSizeEl.textContent = `${originalMB} MB (Txt)`;
            compRatioEl.textContent = `Restored 100%!`;
            compRatioEl.style.color = "var(--neon-blue)";
        }
    }

    // Toggle logic for the Huffman Tree Log
    logToggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            logPanel.classList.remove('hidden');
        } else {
            logPanel.classList.add('hidden');
        }
    });
});
