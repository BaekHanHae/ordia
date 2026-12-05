const fs = require('fs');

function generateReport() {
    const csvData = fs.readFileSync('items.csv', 'utf8');
    const lines = csvData.trim().split('\n');
    const headers = lines[0].split(',');
    const data = lines.slice(1).map(line => {
        const values = line.split(',');
        const item = {};
        headers.forEach((header, i) => {
            item[header.trim()] = values[i].trim();
        });
        return item;
    });

    // D-01: Exclude archived lessons.
    const activeLessons = data.filter(item => item.status === 'active');

    console.log("--- Lesson Score Report ---");
    activeLessons.forEach(lesson => {
        console.log(`Lesson: ${lesson.lesson}, Score: ${lesson.score}`);
    });
}

generateReport();
