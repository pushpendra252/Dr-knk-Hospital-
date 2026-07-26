// 1. शुरुआती लीव बैलेंस
let leaveBalances = { CL: 12, ML: 8, EL: 15 };
let leaveHistory = [];

// 2. ब्राउज़र मेमोरी से पुराना डेटा सुरक्षित लोड करना
try {
    const savedBalances = localStorage.getItem('leaveBalances');
    if (savedBalances) leaveBalances = JSON.parse(savedBalances);

    const savedHistory = localStorage.getItem('leaveHistory');
    if (savedHistory) leaveHistory = JSON.parse(savedHistory);
} catch (error) {
    localStorage.clear(); // खराब डेटा होने पर मेमोरी साफ करें
}

// 3. डैशबोर्ड और टेबल अपडेट करने का फंक्शन
function updateDashboard() {
    if (document.getElementById('cl-balance')) document.getElementById('cl-balance').innerText = leaveBalances.CL;
    if (document.getElementById('ml-balance')) document.getElementById('ml-balance').innerText = leaveBalances.ML;
    if (document.getElementById('el-balance')) document.getElementById('el-balance').innerText = leaveBalances.EL;

    const tableBody = document.getElementById('history-table-body');
    if (tableBody) {
        tableBody.innerHTML = ''; 
        leaveHistory.forEach(record => {
            const row = "<tr>" +
                "<td>" + record.date + "</td>" +
                "<td>" + record.type + "</td>" +
                "<td>" + record.days + "</td>" +
                "<td style='color: green; font-weight: bold;'>" + record.status + "</td>" +
            "</tr>";
            tableBody.innerHTML += row;
        });
    }
}

// 4. फॉर्म सबमिट (छुट्टी घटाने) का लॉजिक
const leaveForm = document.getElementById('leave-form');
if (leaveForm) {
    leaveForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const type = document.getElementById('leave-type').value;
        const days = parseInt(document.getElementById('leave-days').value);

        if (leaveBalances[type] >= days) {
            leaveBalances[type] -= days;
            const today = new Date().toLocaleDateString('hi-IN');
            
            leaveHistory.push({ date: today, type: type, days: days, status: 'Approved' });

            localStorage.setItem('leaveBalances', JSON.stringify(leaveBalances));
            localStorage.setItem('leaveHistory', JSON.stringify(leaveHistory));

            updateDashboard();
            alert(days + " दिन की " + type + " मंजूर हो गई है!");
            leaveForm.reset();
        } else {
            alert("त्रुटि: आपके पास पर्याप्त " + type + " बैलेंस नहीं है!");
        }
    });
}

// 5. पहली बार ऐप लोड होने पर चलाना
updateDashboard();

// 6. सर्विस वर्कर रजिस्ट्रेशन
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(err => console.log(err));
    });
}