import express from 'express';
import multer from 'multer';
import * as xlsx from 'xlsx';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = '/app/data';
const DATA_FILE = path.join(DATA_DIR, 'dataset.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    // In local dev, we might use a local folder
    try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch (err) {
        console.warn('Could not create global data dir, falling back to local ./data');
        if (!fs.existsSync('./data')) fs.mkdirSync('./data');
    }
}

// Helper to get correct path (local dev vs prod)
const getDatasetPath = () => {
    return fs.existsSync(DATA_DIR) ? DATA_FILE : './data/dataset.json';
};

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files from dist
app.use(express.static(path.join(__dirname, 'dist')));

// Configure Multer for memory storage with increased limit
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

// GET /api/data
app.get('/api/data', (req, res) => {
    const filePath = getDatasetPath();
    if (fs.existsSync(filePath)) {
        try {
            const data = fs.readFileSync(filePath, 'utf8');
            res.json(JSON.parse(data));
        } catch (error) {
            console.error('Error reading dataset:', error);
            res.status(500).json({ error: 'Failed to read data' });
        }
    } else {
        res.json([]);
    }
});

// POST /api/upload
app.post('/api/upload', upload.single('file'), (req, res) => {
    // Basic Auth Check
    const password = req.body.password;
    if (password !== 'admin123') {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    try {
        const workbook = xlsx.read(req.file.buffer, { type: 'buffer', cellDates: true });

        // Find the correct sheet - look for one containing our expected columns
        const expectedColumns = ['nombre', 'dni', 'mes-planilla'];
        let sheetName = workbook.SheetNames[0]; // default to first
        let sheet = workbook.Sheets[sheetName];
        let rawData = xlsx.utils.sheet_to_json(sheet);

        for (const name of workbook.SheetNames) {
            const s = workbook.Sheets[name];
            const d = xlsx.utils.sheet_to_json(s);
            if (d && d.length > 0) {
                const headerKeys = Object.keys(d[0]).map(k => k.toLowerCase().replace(/\s+/g, ' ').trim());
                const matchCount = expectedColumns.filter(ec => headerKeys.includes(ec)).length;
                if (matchCount >= 2) {
                    console.log(`Selected sheet "${name}" (matched ${matchCount} expected columns)`);
                    sheetName = name;
                    sheet = s;
                    rawData = d;
                    break;
                }
            }
        }

        // === DEBUG LOGGING ===
        console.log('--- UPLOAD DEBUG ---');
        console.log('Sheet name:', sheetName);
        console.log('Total sheets:', workbook.SheetNames);
        console.log('Raw rows count:', rawData?.length);
        if (rawData && rawData.length > 0) {
            const firstRow = rawData[0];
            console.log('Column headers found:', Object.keys(firstRow));
            console.log('First row raw data:');
            for (const [key, val] of Object.entries(firstRow)) {
                console.log(`  "${key}" => ${JSON.stringify(val)} (type: ${typeof val}, isDate: ${val instanceof Date})`);
            }
        }
        console.log('--- END DEBUG ---');

        // Notify if empty
        if (!rawData || rawData.length === 0) {
            return res.status(400).json({ error: 'Excel file is empty or invalid' });
        }

        // Validate structure based on first row or assume flexible
        // Normalization: Keys based on user provided data
        const normalizedData = rawData.map(row => {
            // Helper to safe parse number
            const parseNum = (val) => {
                if (val instanceof Date) return 0; // Skip dates mistakenly in number columns
                if (typeof val === 'number') return val;
                if (typeof val === 'string') {
                    // Remove commas if present (e.g. "1,200.50")
                    const clean = val.replace(/,/g, '');
                    const num = parseFloat(clean);
                    return isNaN(num) ? 0 : num;
                }
                return 0;
            };

            // Helper to safe parse date to DD/MM/YYYY string
            // Handles: Date objects, Excel serial numbers, and string dates
            const parseDate = (val) => {
                if (!val) return '';
                // JS Date object (from cellDates: true)
                if (val instanceof Date) {
                    const day = String(val.getDate()).padStart(2, '0');
                    const month = String(val.getMonth() + 1).padStart(2, '0');
                    const year = val.getFullYear();
                    return `${day}/${month}/${year}`;
                }
                // Excel serial date number (e.g. 45658 = some date in 2025)
                if (typeof val === 'number') {
                    try {
                        const date = new Date((val - 25569) * 86400 * 1000);
                        if (!isNaN(date.getTime())) {
                            const day = String(date.getUTCDate()).padStart(2, '0');
                            const month = String(date.getUTCMonth() + 1).padStart(2, '0');
                            const year = date.getUTCFullYear();
                            return `${day}/${month}/${year}`;
                        }
                    } catch (e) { /* fall through */ }
                }
                return String(val); // Fallback for string dates (e.g. "01/01/2025")
            };

            // Heuristic for key finding (case-insensitive, trimmed, handles extra spaces)
            const getVal = (key) => {
                const normalizedKey = key.toLowerCase().replace(/\s+/g, ' ').trim();
                const foundKey = Object.keys(row).find(k =>
                    k.toLowerCase().replace(/\s+/g, ' ').trim() === normalizedKey
                );
                return foundKey ? row[foundKey] : undefined;
            };

            // Specific column mapping
            return {
                mes: parseDate(getVal('Mes-Planilla')),
                staff: getVal('STAFF (Organigrama)') || '',
                nombre: getVal('NOMBRE') || 'Unknown',
                sitio: getVal('SITIO') || '',
                estado: getVal('ESTADO') || '',
                dni: getVal('DNI') ? String(getVal('DNI')).trim() : '',
                viaticos: parseNum(getVal('VIATICOS') || getVal('VIATICOS ')),
                movilidad: parseNum(getVal('MOVILIDAD') || getVal('MOVILIDAD '))
            };
        });

        // Debug: log first normalized record
        console.log('First normalized record:', JSON.stringify(normalizedData[0], null, 2));

        const filePath = getDatasetPath();

        // Ensure dir exists if using local fallback path
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        fs.writeFileSync(filePath, JSON.stringify(normalizedData, null, 2));

        res.json({ message: 'Dataset updated successfully', count: normalizedData.length });
    } catch (error) {
        console.error('Error processing file:', error);
        res.status(500).json({ error: `Failed to process Excel file: ${error.message}` });
    }
});

// Catch-all to serve React app
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
