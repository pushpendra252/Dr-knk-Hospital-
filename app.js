// 1. शुरुआती लीव बैलेंस और डेटा स्ट्रक्चर
var leaveBalances = { CL: 12, ML: 8, EL: 15 };
var leaveHistory = [];
var attendanceLog = [];
var currentRole = 'staff';

// 2. लोकल स्टोरेज से पुराना डेटा लोड करना (पूरी तरह सुरक्षित)
function loadData() {
    try {
        var savedBalances = localStorage.getItem('leaveBalances');
        if (savedBalances) {
            leaveBalances = JSON.parse(savedBalances);
        }
        var savedHistory = localStorage.getItem('leaveHistory');
        if (savedHistory) {
            leaveHistory = JSON.parse(savedHistory);
        }
        var savedAttendance = localStorage.getItem('attendanceLog');
        if (savedAttendance) {
            attendanceLog = JSON.parse(savedAttendance);
        }
    } catch (e) {
        console.log("डेटा लोड एरर:", e);
    }
}

// 3. डैशबोर्ड और दोनों टेबल्स को अपडेट करने का फंक्शन
function updateDashboard() {
    document.getElementById('cl-balance').innerText = leaveBalances.CL;
    document.getElementById('ml-balance').innerText = leaveBalances.ML;
    document.getElementById('el-balance').innerText = leaveBalances.EL;

    // लीव हिस्ट्री टेबल अपडेट
    var leaveBody = document.getElementById('history-table-body');
    if (leaveBody) {
        leaveBody.innerHTML = '';
        for (var i = 0; i < leaveHistory.length; i++) {
            var record = leaveHistory[i];
            var row = "<tr>" +
                "<td>" + record.date + "</td>" +
                "<td>" + record.type + "</td>" +
                "<td>" + record.days + "</td>" +
                "<td style='color:green;font-weight:bold;'>" + record.status + "</td>" +
            "</tr>";
            leaveBody.innerHTML += row;
        }
    }

    // अटेंडेंस टेबल अपडेट
    var attBody = document.getElementById('attendance-table-body');
    if (attBody) {
        attBody.innerHTML = '';
        for (var j = 0; j < attendanceLog.length; j++) {
            var log = attendanceLog[j];
            var row = "<tr>" +
                "<td>" + log.date + "</td>" +
                "<td style='color:green;'>" + log.inTime + "</td>" +
                "<td style='color:red;'>" + log.outTime + "</td>" +
                "<td>" + log.status + "</td>" +
            "</tr>";
            attBody.innerHTML += row;
        }
    }
}

// 4. रोल बदलना (Staff <-> Admin लॉगिन)
function switchRole(role) {
    if (role === 'admin') {
        var password = prompt("एडमिन सुरक्षा पासवर्ड दर्ज करें:");
        if (password === 'admin123') {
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
    var today = new Date().toLocaleDateString('hi-IN');
    var time = new Date().toLocaleTimeString('hi-IN');
    
    var existingLog = null;
    for (var i = 0; i < attendanceLog.length; i++) {
        if (attendanceLog[i].date === today) {
            existingLog = attendanceLog[i];
            break;
        }
    }
    
    if (existingLog) {
        alert("आप आज पहले ही Punch In कर चुके हैं!");
        return;
    }

    attendanceLog.push({ date: today, inTime: time, outTime: '--:--:--', status: 'Present' });
    localStorage.setItem('attendanceLog', JSON.stringify(attendanceLog));
    updateDashboard();
    document.getElementById('attendance-msg').innerText = "आज का Punch In समय: " + time;
    alert("Punch In दर्ज किया गया!");
}

// 6. Punch Out लॉजिक
function punchOut() {
    var today = new Date().toLocaleDateString('hi-IN');
    var time = new Date().toLocaleTimeString('hi-IN');
    
    var existingLog = null;
    for (var i = 0; i < attendanceLog.length; i++) {
        if (attendanceLog[i].date === today) {
            existingLog = attendanceLog[i];
            break;
        }
    }
    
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
    document.getElementById('attendance-msg').innerText = "आज का Punch Out समय: " + time;
    alert("Punch Out दर्ज किया गया! आपका दिन शुभ हो।");
}

// 7. लीव फॉर्म सबमिशन
document.getElementById('leave-form').addEventListener('submit', function(e) {
    e.preventDefault();
    var type = document.getElementById('leave-type').value;
    var days = parseInt(document.getElementById('leave-days').value);

    if (leaveBalances[type] >= days) {
        leaveBalances[type] -= days;
        var today = new Date().toLocaleDateString('hi-IN');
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

// 8. एक्सेल (CSV) एक्सपोर्ट फीचर (हिंदी फॉन्ट पूरी तरह ठीक करने के लिए)
function exportToExcel() {
    var csvContent = "";
    csvContent += "--- LEAVE HISTORY ---\nतारीख,प्रकार,दिन,स्टेटस\n";
    
    for (var i = 0; i < leaveHistory.length; i++) {
        var r = leaveHistory[i];
        csvContent += r.date + "," + r.type + "," + r.days + "," + r.status + "\n";
    }

    csvContent += "\n--- ATTENDANCE LOG ---\nतारीख,Punch In टाइम,Punch Out टाइम,स्टेटस\n";
    
    for (var j = 0; j < attendanceLog.length; j++) {
        var log = attendanceLog[j];
        csvContent += log.date + "," + log.inTime + "," + log.outTime + "," + log.status + "\n";
    }

    // एक्सेल को हिंदी भाषा समझाने के लिए UTF-8 BOM बाइट्स (0xEF, 0xBB, 0xBF)
    var bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
    var blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' });
    
    var link = document.createElement("a");
    if (navigator.msSaveBlob) { 
        navigator.msSaveBlob(blob, "Hospital_Report.csv");
    } else {
        link.href = URL.createObjectURL(blob);
        link.setAttribute("download", "Hospital_Report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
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
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('sw.js').catch(function(err) {
            console.log(err);
        });
    });
}