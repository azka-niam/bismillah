# TensorFlow.js Sentiment Analysis - Setup Guide

## Overview
This project is a web-based sentiment analysis application that uses a pre-trained TensorFlow.js model to predict whether restaurant reviews are positive or negative.

## Important: Running with an HTTP Server

**You MUST run this project using an HTTP server, NOT by opening the HTML file directly (file://) in your browser.**

CORS (Cross-Origin Resource Sharing) policies prevent browsers from loading local files from the filesystem, so the model and word index files cannot be loaded without an HTTP server.

### Option 1: Using Python (Recommended)

```bash
# Python 3.x
python -m http.server 8000

# or Python 2.x
python -m SimpleHTTPServer 8000
```

Then open your browser and go to: `http://localhost:8000/starter/`

### Option 2: Using Node.js

```bash
# Install http-server globally
npm install -g http-server

# Run from the starter directory
cd starter
http-server
```

Then open your browser and go to: `http://localhost:8080`

### Option 3: Using VS Code Live Server Extension

1. Install "Live Server" extension in VS Code
2. Right-click on index.html and select "Open with Live Server"

## Project Structure

```
starter/
├── index.html           # Main HTML interface
├── script.js            # Application logic (improved with comments & error handling)
├── word_index.json      # Word-to-index mapping for tokenization
├── yelp_labelled.txt    # Training dataset
├── model.h5             # Keras model file
├── styles/
│   ├── style.css        # Updated styling for results display
│   ├── logo.jpg
│   └── tensorflow_logo.png
└── tfjs_model/
    ├── model.json       # TensorFlow.js model metadata
    └── group1-shard*    # Model weights
```

## Improvements Made

### 1. **TensorFlow.js Integration**
   - Relative paths instead of hardcoded localhost URLs
   - Better error handling with detailed messages
   - Supports any HTTP server configuration

### 2. **Function Enhancements**
   - `init()` - Loads model and word index with proper error handling
   - `getInput()` - Extracts user review text
   - `padSequence()` - Normalizes input length to 20 words
   - `predict()` - Returns sentiment score (0-1)
   - `onClick()` - Validates input and triggers prediction
   - `displayResult()` - NEW: Shows results on the page instead of alerts

### 3. **Code Quality**
   - Added comprehensive comments explaining each function
   - Removed duplicate code (consolidated variable declarations)
   - Fixed missing `myFunction()` definition
   - Proper event listener setup in init()

### 4. **User Interface**
   - Results display in a styled div instead of browser alerts
   - Color-coded feedback (green for positive, red for negative)
   - Confidence percentage display
   - Clear error messages
   - Smooth animations for result appearance

### 5. **Code Comments**
Every function now includes:
- Purpose description
- Parameter explanations
- Logic documentation

## How to Use

1. **Start the HTTP Server** - Use one of the methods above
2. **Open the Application** - Navigate to the local server URL
3. **Wait for Model Loading** - You'll see a loading spinner
4. **Enter a Review** - Type a restaurant review in the input field
5. **Click "Post Review"** - The model will predict sentiment
6. **View Results** - Sentiment prediction displays with confidence score

## Example Reviews to Try

- **Positive**: "The salad is fresh and delicious"
- **Positive**: "Excellent service and great food quality"
- **Negative**: "Food was cold and tasteless"
- **Negative**: "Worst experience ever, never coming back"

## Troubleshooting

### "Failed to load model" Error
- Ensure you're using an HTTP server (not file://)
- Check that `tfjs_model/` folder exists in the starter directory
- Verify `word_index.json` is present
- Check browser console for specific error messages

### WebGL Not Supported
- Your browser doesn't support WebGL (required for TensorFlow.js)
- Try a modern browser: Chrome, Firefox, Edge, or Safari

### Model Takes Too Long to Load
- First load may take 10-30 seconds depending on internet
- Model is cached in browser after first load
- Check network tab in DevTools to monitor downloads

## API Reference

### init()
Initializes the application by loading the model and word index.

### predict(inputText)
Takes array of words, returns sentiment score (0-1).

### padSequence(sequences, maxLen, padding, truncating, pad_value)
Normalizes sequence length to `maxLen` by padding or truncating.

### displayResult(message, type)
Shows result on page with styling based on type: 'positive', 'negative', or 'error'.

## Model Details

- **Training Data**: YELP restaurant reviews
- **Vocabulary**: 2000 most common words
- **Maximum Sequence Length**: 20 words
- **Output**: Probability score (0-1)
  - > 0.5 = Positive sentiment
  - ≤ 0.5 = Negative sentiment
