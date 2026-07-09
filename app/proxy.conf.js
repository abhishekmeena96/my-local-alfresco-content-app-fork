// 1. Check if it already exists in the process environment BEFORE dotenv runs
const existedInProcess = !!process.env.BASE_URL;

// 2. Load variables from the .env file
require('dotenv').config(); 

// 3. Extract the variable
const { BASE_URL } = process.env;

// 4. Determine the source for the console log
let source = 'unknown (not set)';
if (BASE_URL) {
  source = existedInProcess ? 'running process' : '.env file';
}

console.log(`Using backend URL: ${BASE_URL || 'unknown'} (Source: ${source})`);

module.exports = {
  '/alfresco': {
    target: BASE_URL,
    secure: false,
    pathRewrite: {
      '^/alfresco/alfresco': ''
    },
    changeOrigin: true,
    onProxyReq: (request) => {
      if (request['method'] !== 'GET') {
        request.setHeader('origin', BASE_URL);
      }
    }
  }
};