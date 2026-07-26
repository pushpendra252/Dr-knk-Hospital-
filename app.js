// 1. फ़ायरबेस का असली ऑनलाइन लिंक (पूरी तरह सेट)
var FIREBASE_URL = "https://firebaseio.com";

var leaveHistory = [];
var attendanceLog = [];
var currentRole = 'staff';

// कर्मचारी का नाम स्थानीय मेमोरी में याद रखना
function saveLocalName() {
    var name = document.getElementById('emp-name').value.trim();
    if(name) localStorage.setItem('hospital_emp_name', name);
}

function getLocalName() {
    var savedName = localStorage.getItem('hospital_emp_name');
    if(savedName) {
        document.getElementById('emp-name').value = savedName;
        return savedName;
    }
    return "";
}

// क्लाउड डेटाबेस से सारा डेटा लाइव खींचना
function loadCloudData() {
    // लीव डेटा खींचना
    fetch(FIREBASE_URL + "leaves.json")
    .then(function(res) { return res.json(); })
    .then(function(data) {
        leaveHistory = [];
        if (data) {
            for (var key in data) {
                leaveHistory.push(data[key]);
            }
        }
        updateTables();
    });

    // अटेंडेंस डेटा खींचना
    fetch(FIREBASE_URL + "attendance.json")
    .then(function(res) { return res.json(); })
    .then(function(data) {
        attendanceLog = [];
        if (data) {
            for (var key in data) {
                var log = data[key];
                log.id = key; // पंच आउट अपडेट करने के लिए आईडी सुरक्षित रखी
                attendanceLog.push(log);
            }
        }
        updateTables();
    });
}

// स्क्रीन की टेबल्स को रिफ्रेश करना
function updateTables() {
    var leaveBody = document.getElementById('history-table-body');
    if (leaveBody) {
        leaveBody.innerHTML = '';
        for (var i = 0; i < leaveHistory.length; i++) {
            var r = leaveHistory[i];
            leaveBody.innerHTML += "<tr><td>" + r.empName + "</td><td>" + r.date + "</td><td>" + r.type + "</td><td>" + r.days + "</td><td style='color:green;font-weight:bold;'>" + r.status + "</td></tr>";
        }
    }

    var attBody = document.getElementById('attendance-table-body');
    if (attBody) {
        attBody.innerHTML = '';
        for (var j = 0; j < attendanceLog.length; j++) {
            var log = attendanceLog[j];
            attBody.innerHTML += "<tr><td>" + log.empName + "</td><td>" + log.date + "</td><td style='color:green;'>" + log.inTime + "</td><td style='color:red;'>" + log.outTime + "</td><td>" + log.status + "</td></tr>";
        }
    }
}

// रोल बदलना (Staff <-> Admin)
function switchRole(role) {
    if (role === 'admin') {
        var password = prompt("एडमिन सुरक्षा पासवर्ड दर्ज करें:");
        if (password === 'admin123') {
            currentRole = 'admin';
            document.getElementById('role-admin').classList.add('btn-active');
            document.getElementById('role-staff').classList.remove('btn-active');
            document.getElementById('admin-panel').style.display = 'block';
            document.getElementById('role-status').innerText = "वर्तमान रोल: Admin (सभी का लाइव रिकॉर्ड ऑन)";
        } else {
            alert("गलत पासवर्ड!");
        }
    } else {
        currentRole = 'staff';
        document.getElementById('role-staff').classList.add('btn-active');
        document.getElementById('role-admin').classList.remove('btn-active');
        document.getElementById('admin-panel').style.display = 'none';
        document.getElementById('role-status').innerText = "वर्तमान रोल: Staff (सीमित अधिकार)";
    }
}

// Punch In लॉजिक (क्लाउड पर डेटा भेजना)
function punchIn() {
    var empName = document.getElementById('emp-name').value.trim();
    if (!empName) { alert("कृपया हाज़िरी लगाने से पहले अपना नाम दर्ज करें!"); return; }

    var today = new Date().toLocaleDateString('hi-IN');
    var time = new Date().toLocaleTimeString('hi-IN');
    
    // चेक करें कि इस कर्मचारी ने आज पहले ही punch in तो नहीं किया
    for (var i = 0; i < attendanceLog.length; i++) {
        if (attendanceLog[i].date === today && attendanceLog[i].empName === empName) {
            alert("आप आज पहले ही Punch In कर चुके हैं!");
            return;
        }
    }

    var newAttendance = { empName: empName, date: today, inTime: time, outTime: '--:--:--', status: 'Present' };

    fetch(FIREBASE_URL + "attendance.json", {
        method: "POST",
        body: JSON.stringify(newAttendance)
    }).then(function() {
        loadCloudData();
        alert("Punch In क्लाउड पर दर्ज किया गया!");
    });
}

// Punch Out लॉजिक (क्लाउड पर डेटा अपडेट करना)
function punchOut() {
    var empName = document.getElementById('emp-name').value.trim();
    if (!empName) { alert("कृपया अपना नाम दर्ज करें!"); return; }

    var today = new Date().toLocaleDateString('hi-IN');
    var time = new Date().toLocaleTimeString('hi-IN');
    
    var userLog = null;
    for (var i = 0; i < attendanceLog.length; i++) {
        if (attendanceLog[i].date === today && attendanceLog[i].empName === empName) {
            userLog = attendanceLog[i];
            break;
        }
    }
    
    if (!userLog) { alert("कृपया पहले Punch In करें!"); return; }
    if (userLog.outTime !== '--:--:--') { alert("आप आज का Punch Out कर चुके हैं!"); return; }

    fetch(FIREBASE_URL + "attendance/" + userLog.id + "/outTime.json", {
        method: "PUT",
        body: JSON.stringify(time)
    }).then(function() {
        loadCloudData();
        alert("Punch Out दर्ज किया गया!");
    });
}

// छुट्टी आवेदन सबमिशन (क्लाउड पर भेजना)
document.getElementById('leave-form').addEventListener('submit', function(e) {
    e.preventDefault();
    var empName = document.getElementById('emp-name').value.trim();
    if (!empName) { alert("कृपया आवेदन से पहले अपना नाम दर्ज करें!"); return; }

    var type = document.getElementById('leave-type').value;
    var days = parseInt(document.getElementById('leave-days').value);
    var today = new Date().toLocaleDateString('hi-IN');

    var newLeave = { empName: empName, date: today, type: type, days: days, status: 'Approved' };

    fetch(FIREBASE_URL + "leaves.json", {
        method: "POST",
        body: JSON.stringify(newLeave)
    }).then(function() {
        loadCloudData();
        alert("छुट्टी क्लाउड पर सबमिट हो गई है!");
        document.getElementById('leave-form').reset();
    });
});

// एक्सेल (CSV) डाउनलोड टूल
function exportToExcel() {
    var csvContent = "";
    csvContent += "--- LEAVE HISTORY ---\nकर्मचारी का नाम,तारीख,प्रकार,दिन,स्टेटस\n";
    for (var i = 0; i < leaveHistory.length; i++) {
        var r = leaveHistory[i];
        csvContent += r.empName + "," + r.date + "," + r.type + "," + r.days + "," + r.status + "\n";
    }

    csvContent += "\n--- ATTENDANCE LOG ---\nकर्मचारी का नाम,तारीख,Punch In,Punch Out,स्टेटस\n";
    for (var j = 0; j < attendanceLog.length; j++) {
        var log = attendanceLog[j];
        csvContent += log.empName + "," + log.date + "," + log.inTime + "," + log.outTime + "," + log.status + "\n";
    }

    var bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
    var blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "Hospital_Global_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// एडमिन पैनल से क्लाउड रीसेट करना
function resetAllCloudData() {
    if (confirm("क्या आप वाकई क्लाउड सर्वर का पूरा डेटा डिलीट करना चाहते हैं?")) {
        fetch(FIREBASE_URL + ".json", { method: "DELETE" })
        .then(function() {
            loadCloudData();
            alert("क्लाउड डेटाबेस पूरी तरह साफ़ कर दिया गया है!");
        });
    }
}

// शुरुआती एक्ज़ीक्यूशन
getLocalName();
loadCloudData();

// लाइव अपडेट के लिए हर 10 सेकंड में क्लाउड से ऑटो-सिंक करना
setInterval(loadCloudData, 10000);