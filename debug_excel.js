import * as xlsx from 'xlsx';
import fs from 'fs';
import path from 'path';

const filePath = path.resolve('./src/test_real_data.xlsx');
console.log('Reading file:', filePath);

const buffer = fs.readFileSync(filePath);

// Try with cellDates: true
const workbook = xlsx.read(buffer, { type: 'buffer', cellDates: true });

console.log('\n=== WORKBOOK INFO ===');
console.log('Sheet names:', workbook.SheetNames);

for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const rawData = xlsx.utils.sheet_to_json(sheet);

    console.log(`\n=== SHEET: "${sheetName}" ===`);
    console.log('Row count:', rawData.length);

    if (rawData.length > 0) {
        const firstRow = rawData[0];
        console.log('\n--- COLUMN HEADERS ---');
        const keys = Object.keys(firstRow);
        keys.forEach((key, i) => {
            console.log(`  [${i}] "${key}"`);
        });

        console.log('\n--- FIRST ROW (raw values + types) ---');
        for (const [key, val] of Object.entries(firstRow)) {
            console.log(`  "${key}" => ${JSON.stringify(val)} (type: ${typeof val}, isDate: ${val instanceof Date})`);
        }

        if (rawData.length > 1) {
            console.log('\n--- SECOND ROW (raw values + types) ---');
            for (const [key, val] of Object.entries(rawData[1])) {
                console.log(`  "${key}" => ${JSON.stringify(val)} (type: ${typeof val}, isDate: ${val instanceof Date})`);
            }
        }

        // Also try WITHOUT cellDates to see the raw serial numbers
        console.log('\n--- FIRST ROW WITHOUT cellDates (raw serial numbers) ---');
        const workbook2 = xlsx.read(buffer, { type: 'buffer' });
        const sheet2 = workbook2.Sheets[sheetName];
        const rawData2 = xlsx.utils.sheet_to_json(sheet2);
        if (rawData2.length > 0) {
            for (const [key, val] of Object.entries(rawData2[0])) {
                console.log(`  "${key}" => ${JSON.stringify(val)} (type: ${typeof val})`);
            }
        }

        // Check if "VIATICOS" column exists (with different possible spellings)
        console.log('\n--- KEY MATCHING CHECK ---');
        const targetKeys = ['Mes-Planilla', 'STAFF (Organigrama)', 'NOMBRE', 'SITIO', 'ESTADO', 'DNI', 'VIATICOS', 'MOVILIDAD'];
        for (const target of targetKeys) {
            const normalizedTarget = target.toLowerCase().replace(/\s+/g, ' ').trim();
            const match = keys.find(k => k.toLowerCase().replace(/\s+/g, ' ').trim() === normalizedTarget);
            console.log(`  Looking for "${target}" => ${match ? `FOUND as "${match}"` : 'NOT FOUND'}`);
        }
    }
}
