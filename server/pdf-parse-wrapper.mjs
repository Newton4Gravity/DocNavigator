// Wrapper for pdf-parse to avoid test file loading
import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';

// Mock the test data that pdf-parse tries to load on init
const mockTestData = Buffer.from('dummy pdf data');

// Override pdf-parse's test file loading
const originalReadFileSync = fs.readFileSync;
fs.readFileSync = function(filepath, options) {
  if (filepath.includes('test/data/05-versions-space.pdf')) {
    return mockTestData;
  }
  return originalReadFileSync(filepath, options);
};

export default pdfParse;