import * as xlsx from 'xlsx';
import fs from 'fs';

// Helper to create a date object (months are 0-indexed in JS Date)
const d = (year, month, day) => new Date(year, month - 1, day);

const data = [
    {
        "Mes-Planilla": d(2025, 1, 1), // Real Date Object
        "STAFF (Organigrama)": "Representante Orion en sitio",
        "NOMBRE": "DURAND FLOREZ, GUMER ALAN",
        "SITIO": "SEDE CENTRAL",
        "ESTADO": "ACTIVO",
        "DNI": 42053484,
        "FECHA DE CESE": "",
        "MES N°": 12,
        "HABER BASICO": 20000,
        "DESCANSO MEDICO": 0,
        "ASIG. FAM": 102.5,
        "MOVILIDAD": 200,
        "VIATICOS": 2800,
        "SOBRETIEMPOS": 0,
        "COSTO ABONADO MES": 23102.5,
        "PROVISION RETROACTIVA DE CTS POR INCREMENTO SE SUELDO": 0,
        "CTS": 1954.41,
        "PROVISION RETROACTIVA DE GRATIFICACION POR INCREMENTO SE SUELDO": 0,
        "GRATIFICACIONES": 3350.42,
        "BONIF PROP LEY 30334 (0313)": 226.15,
        "Provision retroactiva de Vacacacion por incremento se sueldo": 0,
        "VACACIONES": 1675.21,
        "ESSALUD Y SEGUROS": 2220.315,
        "COSTO BRUTO MES": 32529.005
    },
    {
        "Mes-Planilla": d(2025, 1, 1),
        "STAFF (Organigrama)": "Representante GCZ en sitio",
        "NOMBRE": "SUAREZ RISCO, JEAN PAUL",
        "SITIO": "SEDE CENTRAL",
        "ESTADO": "ACTIVO",
        "DNI": 41053820,
        "FECHA DE CESE": "",
        "MES N°": 12,
        "HABER BASICO": 20000,
        "DESCANSO MEDICO": 0,
        "ASIG. FAM": 102.5,
        "MOVILIDAD": 200,
        "VIATICOS": 2800,
        "SOBRETIEMPOS": 0,
        "COSTO ABONADO MES": 23102.5,
        "PROVISION RETROACTIVA DE CTS POR INCREMENTO SE SUELDO": 0,
        "CTS": 1954.41,
        "PROVISION RETROACTIVA DE GRATIFICACION POR INCREMENTO SE SUELDO": 0,
        "GRATIFICACIONES": 3350.42,
        "BONIF PROP LEY 30334 (0313)": 301.54,
        "Provision retroactiva de Vacacacion por incremento se sueldo": 0,
        "VACACIONES": 1675.21,
        "ESSALUD Y SEGUROS": 2223.485,
        "COSTO BRUTO MES": 32607.565
    },
    {
        "Mes-Planilla": d(2025, 2, 1),
        "STAFF (Organigrama)": "Jefe Control Documentario",
        "NOMBRE": "HERRERA MOSTAJO, MARINA LISSET",
        "SITIO": "SEDE CENTRAL",
        "ESTADO": "ACTIVO",
        "DNI": 41112245,
        "FECHA DE CESE": "",
        "MES N°": 12,
        "HABER BASICO": 6000,
        "DESCANSO MEDICO": 0,
        "ASIG. FAM": 0,
        "MOVILIDAD": 200,
        "VIATICOS": 800,
        "SOBRETIEMPOS": 0,
        "COSTO ABONADO MES": 7000,
        "PROVISION RETROACTIVA DE CTS POR INCREMENTO SE SUELDO": 0,
        "CTS": 583.33,
        "PROVISION RETROACTIVA DE GRATIFICACION POR INCREMENTO SE SUELDO": 0,
        "GRATIFICACIONES": 1000,
        "BONIF PROP LEY 30334 (0313)": 67.5,
        "Provision retroactiva de Vacacacion por incremento se sueldo": 0,
        "VACACIONES": 500,
        "ESSALUD Y SEGUROS": 716.92,
        "COSTO BRUTO MES": 9867.75
    }
];

const worksheet = xlsx.utils.json_to_sheet(data);
const workbook = xlsx.utils.book_new();
xlsx.utils.book_append_sheet(workbook, worksheet, "Planilla");

const outputFilename = 'test_data_dates.xlsx';
xlsx.writeFile(workbook, outputFilename);

console.log(`Excel file created: ${outputFilename}`);
