
import express from 'express';

const app = express();
const PORT = 3060;

app.get('/test', (req, res) => {
    console.log('Test request received');
    res.json({ message: 'Debug server alive' });
});

console.log(`Starting debug server on port ${PORT}...`);
app.listen(PORT, () => {
    console.log(`Debug server is running on port ${PORT}`);
});

// Prevent process from exiting immediately if event loop is empty
// (though listen() should handle this)
setInterval(() => {
    // console.log('Keep-alive heartbeat');
}, 10000);
