const { productionErrorHandler } = require('./middleware/productionErrorHandler');

// Mock helpers
const createMockReq = () => ({
    method: 'GET',
    path: '/test',
    ip: '127.0.0.1',
    query: {},
    body: {}
});

const createMockRes = () => {
    const res = {};
    res.status = (code) => {
        res.statusCode = code;
        return res;
    };
    res.json = (data) => {
        res.data = data;
        return res;
    };
    return res;
};

const mockNext = () => { };

const runTest = (envName) => {
    console.log(`\n--- Testing in ${envName} mode ---`);
    process.env.NODE_ENV = envName;

    const req = createMockReq();
    const res = createMockRes();
    const err = new Error('Test Error');
    err.stack = 'Error: Test Error\n    at Object.<anonymous>...'; // Mock stack trace
    err.statusCode = 500;

    productionErrorHandler(err, req, res, mockNext);

    console.log('Response Status:', res.statusCode);
    console.log('Response Data:', JSON.stringify(res.data, null, 2));

    if (envName === 'production') {
        if (res.data.stack === null && res.data.details === null) {
            console.log('✅ PASS: Stack trace concealed in production.');
        } else {
            console.log('❌ FAIL: Stack trace or details leaked in production.');
        }
    } else {
        if (res.data.stack) {
            console.log('✅ PASS: Stack trace visible in development.');
        } else {
            console.log('❌ FAIL: Stack trace missing in development.');
        }
    }
};

// Run tests
try {
    runTest('development');
    runTest('production');
} catch (error) {
    console.error('Test execution failed:', error);
}
