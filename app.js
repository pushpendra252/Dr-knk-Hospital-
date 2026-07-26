// 1. डेटा स्ट्रक्चर सेट करना
let leaveBalances = { CL: 12, ML: 8, EL: 15 };
let leaveHistory = [];
let attendanceLog = [];
let currentRole = 'staff';

// 2. LocalStorage से पुराना डेटा लोड करना
function loadData() {
    try {
        if (localStorage.getItem('leaveBalances')) leaveBalances = JSON.parse(localStorage.getItem('leaveBalances'));
        if (localStorage.getItem('leaveHistory')) leaveHistory = JSON.parse(localStorage.getItem('leaveHistory'));
        if (localStorage.getItem('attendanceLog')) attendanceLog = JSON.parse(localStorage.getItem('attendanceLog'));
    } catch (e) {
        console.log("डेटा लोड एरर:", e);
    }
}

// 3. डैशबोर्ड और टेबल्स अपडेट करना
function updateDashboard() {
    document.getElementById('cl-balance').innerText = leaveBalances.CL;
    document.getElementById('ml-balance').innerText = leaveBalances.ML;
    document.getElementById('el-balance').innerText = leaveBalances.EL;

    // लीव हिस्ट्री टेबल अपडेट
    const leaveBody = document.getElementById('history-table-body');
    leaveBody.innerHTML = '';
    leaveHistory.forEach(record => {
        leaveBody.innerHTML += "<tr><td>" + record.date + "</td><td>" + record.type + "</td><td>" + record.days + "</td><td style='color:green;font-weight:bold;'>" + record.status + "</td></tr>";
    });

    // अटेंडेंस टेबल अपडेट
    const attBody = document.getElementById('attendance-table-body');
    attBody.innerHTML = '';
    attendanceLog.forEach(log => {
        attBody.innerHTML += "<tr><td>" + log.date + "</td><td style='color:green;'>" + log.inTime + "</td><td style='color:red;'>" + log.outTime + "</td><td>" + log.status + "</td></tr>";
    });
}

// 4. रोल बदलना (Staff <-> Admin लॉगिन)
function switchRole(role) {
    if (role === 'admin') {
        const password = prompt("एडमिन सुरक्षा पासवर्ड दर्ज करें:");
        if (password === 'admin123') { // डिफॉल्ट पासवर्ड
            currentRole = 'admin';
            document.getElementById('role-admin').classList.add('btn-active');
            document.getElementById('role-staff').classList.remove('btn-active');
            document.getElementById('admin-panel').style.display = 'block';
            document.getElementById('role-status').innerText = "वर्तमान रोल: Admin (सभी अधिकार अनलॉक)";
            alert("एडमिन लॉगिन सफल!");
        } else {
            alert("गलत पासवर्ड! आप स्टाफ मोड में ही रहेंगे।");
        }
    } else {
        currentRole = 'staff';
        document.getElementById('role-staff').classList.add('btn-active');
        document.getElementById('role-admin').classList.remove('btn-active');
        document.getElementById('admin-panel').style.display = 'none';
        document.getElementById('role-status').innerText = "वर्तमान रोल: Staff (सीमित अधिकार)";
    }
}

// 5. Punch In लॉजिक
function punchIn() {
    const today = new Date().toLocaleDateString('hi-IN');
    const time = new Date().toLocaleTimeString('hi-IN');
    
    // चेक करें कि आज पहले ही पंच इन तो नहीं कर लिया
    const existingLog = attendanceLog.find(log => log.date === today);
    if (existingLog) {
        alert("आप आज पहले ही Punch In कर चुके हैं!");
        return;
    }

    attendanceLog.push({ date: today, inTime: time, outTime: '--:--:--', status: 'Present' });
    localStorage.setItem('attendanceLog', JSON.stringify(attendanceLog));
    updateDashboard();
    document.getElementById('attendance-msg').innerText = "आज का Punch In सफल समय: " + time;
    alert("Punch In दर्ज किया गया!");
}

// 6. Punch Out लॉजिक
function punchOut() {
    const today = new Date().toLocaleDateString('hi-IN');
    const time = new Date().toLocaleTimeString('hi-IN');
    
    const existingLog = attendanceLog.find(log => log.date === today);
    if (!existingLog) {
        alert("कृपया पहले Punch In करें!");
        return;
    }
    if (existingLog.outTime !== '--:--:--') {
        alert("आप आज का Punch Out पहले ही दर्ज कर चुके हैं!");
        return;
    }

    existingLog.outTime = time;
    localStorage.setItem('attendanceLog', JSON.stringify(attendanceLog));
    updateDashboard();
    document.getElementById('attendance-msg').innerText = "आज का Punch Out सफल समय: " + time;
    alert("Punch Out दर्ज किया गया! आपका दिन शुभ हो।");
}

// 7. लीव फॉर्म सबमिशन
document.getElementById('leave-form').addEventListener('submit', function(e) {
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
        alert(days + " दिन की " + type + " मंजूर की गई।");
        document.getElementById('leave-form').reset();
    } else {
        alert("त्रुटि: पर्याप्त लीव बैलेंस नहीं है!");
    }
});

// 8. एक्सेल (CSV) एक्सपोर्ट फीचर
function exportToExcel() {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // लीव हिस्ट्री का डेटा जोड़ना
    csvContent += "--- LEAVE HISTORY ---\nतारीख,प्रकार,दिन,स्टेटस\n";
    leaveHistory.forEach(r => {
        csvContent += ${r.date},${r.type},${r.days},${r.status}\n;
    });

    // अटेंडेंस का डेटा जोड़ना
    csvContent += "\n--- ATTENDANCE LOG ---\nतारीख,Punch In टाइम,Punch Out टाइम,स्टेटस\n";
    attendanceLog.forEach(log => {
        csvContent += ${log.date},${log.inTime},${log.outTime},${log.status}\n;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Hospital_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// 9. एडमिन डेटा रीसेट टूल
function resetAllData() {
    if (confirm("क्या आप वाकई पूरा डेटा डिलीट करके रीसेट करना चाहते हैं? यह वापस नहीं आएगा।")) {
        localStorage.clear();
        leaveBalances = { CL: 12, ML: 8, EL: 15 };
        leaveHistory = [];
        attendanceLog = [];
        updateDashboard();
        alert("पूरा डेटा रीसेट कर दिया गया है!");
    }
}

// शुरुआती लोड एक्ज़ीक्यूशन
loadData();
updateDashboard();

// सर्विस वर्कर रजिस्ट्रेशन
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').catch(err => console.log(err));
    });
}