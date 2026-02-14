// Replace this with your computer's local IP address found via ipconfig/ifconfig
// Example: http://192.168.1.5:3050/api
// Current detected IP: 172.20.95.118

const SERVER_IP = '172.20.95.118';
const PORT = '3050';

export const BASE_URL = `http://${SERVER_IP}:${PORT}`;
export const API_URL = `${BASE_URL}/api`;
