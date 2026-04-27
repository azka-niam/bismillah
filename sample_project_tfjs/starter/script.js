// ----Kolom deklarasi variabel-----
// Status model dan data
let isModelLoaded = false;
let model;
let word2index;

// Parameter data preprocessing
const maxlen = 20;
const vocab_size = 2000;
const padding = 'post';
const truncating = 'post';


// -----------------------------------

// Initialize the application on page load
function myFunction() {
    detectWebGLContext();
}

// Display the main app interface after model loads
function showPage() {
    document.getElementById("loaderlabel").style.display = "none";
    document.getElementById("loader").style.display = "none";
    document.getElementById("mainAPP").style.display = "block";
}

function detectWebGLContext() {
    // Create canvas element to check WebGL support
    // The canvas is not added to the document, so it won't be displayed
    var canvas = document.createElement("canvas");

    // Get WebGL context from canvas element
    var gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");

    // Check if WebGL is supported
    if (gl && gl instanceof WebGLRenderingContext) {
        console.log("Congratulations! Your browser supports WebGL.");
        init();
    } else {
        alert("Failed to get WebGL context. Your browser or device may not support WebGL.");
        document.getElementById("loaderlabel").innerHTML = "<h2>WebGL Not Supported</h2>";
    }
}

detectWebGLContext();

// ----Kolom fungsi `getInput()`-----
// Function: Extract and return the user's review text from the input field
function getInput() {
    const reviewText = document.getElementById('input');
    return reviewText.value;
}
// -----------------------------------


// ----Kolom fungsi `padSequence()`-----
// Function: Pad or truncate sequences to ensure they all have the same length (maxLen)
// Parameters: sequences (array of word indices), maxLen (target length), padding (pre/post), 
//             truncating (pre/post), pad_value (fill value, default 0)
function padSequence(sequences, maxLen, padding = 'post', truncating = 'post', pad_value = 0) {
    return sequences.map(seq => {
        // If sequence is longer than maxLen, truncate it
        if (seq.length > maxLen) {
            if (truncating === 'pre') {
                // Remove elements from the beginning
                seq.splice(0, seq.length - maxLen);
            } else {
                // Remove elements from the end (default)
                seq.splice(maxLen, seq.length - maxLen);
            }
        }

        // If sequence is shorter than maxLen, add padding
        if (seq.length < maxLen) {
            const pad = [];
            for (let i = 0; i < maxLen - seq.length; i++) {
                pad.push(pad_value);
            }

            if (padding === 'pre') {
                // Add padding at the beginning
                seq = pad.concat(seq);
            } else {
                // Add padding at the end (default)
                seq = seq.concat(pad);
            }
        }

        return seq;
    });
}
// -----------------------------------


// ----Kolom fungsi `predict()`-----
// Function: Predict sentiment score (0-1) for the given input text
// Returns a score where > 0.5 indicates positive sentiment, <= 0.5 indicates negative
function predict(inputText) {
    // Convert input words to indices using the word_index dictionary
    const sequence = inputText.map(word => {
        let indexed = word2index[word];
        if (indexed === undefined) {
            return 1; // Use OOV (Out-Of-Vocabulary) token value for unknown words
        }
        return indexed;
    });

    // Apply padding/truncating to match model's expected input length
    const paddedSequence = padSequence([sequence], maxlen);

    // Use TensorFlow to make the prediction
    const score = tf.tidy(() => {
        const input = tf.tensor2d(paddedSequence, [1, maxlen]); // Convert to 2D tensor
        const result = model.predict(input);                     // Get model prediction
        return result.dataSync()[0];                             // Extract the score value
    });

    return score;
}
// -----------------------------------


// ----Kolom fungsi `onClick()`-----
// Function: Handle button click event - validate input, predict sentiment, and display results
function onClick() {
    // Check if model is loaded before processing
    if (!isModelLoaded) {
        displayResult('Model not loaded yet. Please wait...', 'error');
        return;
    }

    // Get and validate user input
    const rawInput = getInput();
    if (rawInput.trim() === '') {
        displayResult("Review can't be empty. Please enter your review.", 'error');
        document.getElementById('input').focus();
        return;
    }

    // Convert to lowercase and split into words (using regex for better accuracy)
    const inputText = rawInput.trim().toLowerCase().split(/\s+/);

    // Get prediction score (0-1)
    let score = predict(inputText);

    // Format score to 4 decimal places for better readability
    const formattedScore = (score * 100).toFixed(2);

    // Determine sentiment based on score and display result
    if (score > 0.5) {
        displayResult(`✓ POSITIVE REVIEW (${formattedScore}% confidence)`, 'positive');
    } else {
        displayResult(`✗ NEGATIVE REVIEW (${(100 - formattedScore)}% confidence)`, 'negative');
    }

    // Clear input field for next review
    document.getElementById('input').value = '';
}

// Function: Display prediction result on the webpage with appropriate styling
function displayResult(message, type) {
    const resultContainer = document.getElementById('resultContainer');
    resultContainer.className = 'result-' + type;
    resultContainer.textContent = message;
    resultContainer.style.display = 'block';
}
// -----------------------------------


// ----Kolom fungsi `init()`-----
// Function: Initialize the application by loading the TensorFlow.js model and word index
async function init() {
    try {
        // Load the TensorFlow.js model from the tfjs_model folder
        // Uses relative path for flexibility with different server setups
        model = await tf.loadLayersModel('./tfjs_model/model.json');
        isModelLoaded = true;
        console.log('Model loaded successfully');

        // Load the word_index.json for word-to-index mapping
        const word_indexResponse = await fetch('./word_index.json');
        if (!word_indexResponse.ok) {
            throw new Error('Failed to load word_index.json');
        }
        word2index = await word_indexResponse.json();
        console.log('Word index loaded successfully');

        // Display model architecture summary in browser console
        console.log(model.summary());
        console.log('Model & Metadata Loaded Successfully');

        // Setup button event listener after model is loaded
        const button = document.getElementById('predictButton');
        if (button) {
            button.addEventListener('click', onClick);
        }

        // Hide loading animation and show the main application
        showPage();

    } catch (error) {
        console.error("Error loading resources:", error);
        const errorMsg = `Failed to load model. Make sure:\n1. You're running this on a local HTTP server (not file://)\n2. The tfjs_model folder exists in the same directory\n3. word_index.json is in the same directory\n\nError: ${error.message}`;
        alert(errorMsg);
        document.getElementById("loaderlabel").innerHTML = "<h2>Failed to Load Model</h2>";
    }
}
// -----------------------------------