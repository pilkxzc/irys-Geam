const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const ip = require('ip');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Функція для безпечного читання JSON файлу
async function safeReadJSON(filePath, defaultData) {
    try {
        const data = await fs.readFile(filePath, 'utf8');
        if (!data.trim()) {
            // Якщо файл порожній, повертаємо значення за замовчуванням
            return defaultData;
        }
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT' || error instanceof SyntaxError) {
            // Якщо файл не існує або має неправильний формат, повертаємо значення за замовчуванням
            return defaultData;
        }
        throw error;
    }
}

// Функція для безпечного запису JSON файлу
async function safeWriteJSON(filePath, data) {
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

// API endpoints
app.get('/api/codes', async (req, res) => {
    try {
        const codesPath = path.join(__dirname, 'database', 'codes.json');
        const defaultData = { codes: [] };
        const data = await safeReadJSON(codesPath, defaultData);
        
        // Зберігаємо правильний формат, якщо дані були пошкоджені
        await safeWriteJSON(codesPath, data);
        
        res.json(data);
    } catch (error) {
        console.error('Error reading codes:', error);
        res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});

app.post('/api/codes', async (req, res) => {
    try {
        const codesPath = path.join(__dirname, 'database', 'codes.json');
        
        // Перевіряємо валідність даних перед збереженням
        if (!req.body || !Array.isArray(req.body.codes)) {
            throw new Error('Invalid data format');
        }
        
        await safeWriteJSON(codesPath, req.body);
        res.json({ success: true });
    } catch (error) {
        console.error('Error saving codes:', error);
        res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});

app.get('/api/admins', async (req, res) => {
    try {
        const adminsPath = path.join(__dirname, 'database', 'admins.json');
        const defaultData = {
            admins: [
                {
                    username: "megymin",
                    password: "401483"
                }
            ]
        };
        const data = await safeReadJSON(adminsPath, defaultData);
        
        // Зберігаємо правильний формат, якщо дані були пошкоджені
        await safeWriteJSON(adminsPath, data);
        
        res.json(data);
    } catch (error) {
        console.error('Error reading admins:', error);
        res.status(500).json({ error: 'Internal server error', details: error.message });
    }
});

// Start server
app.listen(port, '0.0.0.0', () => {
    const localIp = ip.address();
    console.log('\x1b[32m%s\x1b[0m', `
    ╔════════════════════════════════════════════════════════════╗
    ║                    Geaim Server Started                    ║
    ╠════════════════════════════════════════════════════════════╣
    ║                                                            ║
    ║  Local URL:      http://localhost:${port}                    
    ║  Network URL:    http://${localIp}:${port}                    
    ║                                                            ║
    ║  Admin Panel:    http://${localIp}:${port}/admin.html        
    ║                                                            ║
    ╚════════════════════════════════════════════════════════════╝
    `);
}); 