import http from 'http';

const queryData = () => {
    http.get('http://localhost:3000/api/data', (res) => {
        let d = '';
        res.on('data', c => d += c);
        res.on('end', () => {
            const data = JSON.parse(d);
            const person = data.filter(r => r.dni === '40715763');
            console.log('Records for DNI 40715763:', person.length);
            if (person.length > 0) {
                console.log('Sample Record:', JSON.stringify(person[0], null, 2));
                console.log('\nMonthly Breakdown:');
                person.forEach(p => {
                    console.log(`- ${p.mes}: Viaticos=${p.viaticos}, Movilidad=${p.movilidad}`);
                });
            } else {
                console.log('DNI 40715763 NOT FOUND in current backend data.');
                const names = [...new Set(data.filter(r => r.nombre.includes('LUCANO')).map(r => `${r.nombre} (DNI: ${r.dni})`))];
                console.log('Similar names found:', names);
            }
        });
    }).on('error', e => console.log('Error:', e.message));
};

queryData();
