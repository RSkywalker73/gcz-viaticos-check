import * as xlsx from 'xlsx';
import fs from 'fs';

const filePath = 'c:/Users/Usuario/Documents/Dev Projects/gcz-viaticos-check/src/planillas_viaticos_acumulados.xlsx';

try {
    const buffer = fs.readFileSync(filePath);
    const workbook = xlsx.read(buffer, { type: 'buffer', cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData = xlsx.utils.sheet_to_json(sheet);

    const dniToFind = '48715763';
    const nameToFind = 'LUCANO ROSAS';

    const matches = rawData.filter(r =>
        (r.DNI && r.DNI.toString().includes(dniToFind)) ||
        (r.NOMBRE && r.NOMBRE.toString().toUpperCase().includes(nameToFind))
    );

    console.log(`--- ANALYSIS FOR ${nameToFind} / ${dniToFind} ---`);
    console.log(`Found ${matches.length} matches.`);

    matches.forEach((m, i) => {
        console.log(`\nMatch ${i + 1}:`);
        console.log(`  Month: ${m['Mes-Planilla']}`);
        console.log(`  Name: ${m['NOMBRE']}`);
        console.log(`  DNI: ${m['DNI']}`);
        console.log(`  Staff: ${m['STAFF (Organigrama)']}`);
        console.log(`  Viaticos raw: "${m['VIATICOS ']}" (type: ${typeof m['VIATICOS ']})`);
        console.log(`  Movilidad raw: "${m['MOVILIDAD']}" (type: ${typeof m['MOVILIDAD']})`);

        // Let's also check if there are other columns that might contain data
        const keysWithData = Object.keys(m).filter(k => m[k] !== "" && m[k] !== 0 && m[k] !== null && m[k] !== undefined);
        console.log(`  Keys with data: ${keysWithData.join(', ')}`);
    });

} catch (err) {
    console.error('Error:', err);
}
