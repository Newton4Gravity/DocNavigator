// Wrapper for pdf-parse to avoid test file loading
const fs = require('fs');
const path = require('path');

// Mock the test data that pdf-parse tries to load on init
const mockTestPdf = Buffer.from('dummy pdf data');

// Intercept fs.readFileSync to handle pdf-parse test file requests
const originalReadFileSync = fs.readFileSync;
fs.readFileSync = function(path, options) {
  if (path.includes('test/data/05-versions-space.pdf')) {
    return mockTestPdf;
  }
  return originalReadFileSync(path, options);
};

// Import the actual pdf-parse library
const pdfParse = require('pdf-parse');

module.exports = pdfParse;
