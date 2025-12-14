// ===== CẤU HÌNH =====
const PASSWORD_ADMIN = "chi-doan-123";

const deviceId = localStorage.getItem("deviceId") || (
    localStorage.setItem("deviceId", navigator.userAgent),
    localStorage.getItem("deviceId")
);

let daDiemDanh = JSON.parse(localStorage.getItem("diemdanh")) || [];

// ===== Load giờ mặc định lên input =====
window.addEventListener("DOMContentLoaded", () => {
    const timeStartInput = document.getElementById("timeStart");
    const timeEndInput = document.getElementById("timeEnd");

    const storedStart = localStorage.getItem("TIME_START") || "18:00";
    const storedEnd   = localStorage.getItem("TIME_END") || "19:30";

    if (timeStartInput) timeStartInput.value = storedStart;
    if (timeEndInput)   timeEndInput.value   = storedEnd;
});

// ===== Chuyển "HH:MM" sang số phút =====
function toMinutes(timeStr) {
    const [h, m] = timeStr.split(":").map(Number);
    return h*60 + m;
}

// ===== ĐIỂM DANH =====
window.diemDanh = function() {
    const hoTen = document.getElementById("hoTen").value.trim();
    const truongTHPT = document.getElementById("truongTHPT").value.trim();
    const msg = document.getElementById("msg");

    if (!hoTen || !truongTHPT) {
        msg.innerText = "❗ Vui lòng nhập đầy đủ thông tin";
        return;
    }

    // Chống trùng thiết bị
    if (daDiemDanh.some(d => d.deviceId === deviceId)) {
        msg.innerText = "⚠️ Thiết bị này đã điểm danh";
        return;
    }

    // Lấy giờ mới nhất từ localStorage
    const TIME_START = localStorage.getItem("TIME_START") || "00:00";
    const TIME_END   = localStorage.getItem("TIME_END") || "23:59";

    const now = new Date();
    const gioHienTai = now.getHours()*60 + now.getMinutes();
    const gioBatDau = toMinutes(TIME_START);
    const gioKetThuc = toMinutes(TIME_END);

    if (gioHienTai < gioBatDau || gioHienTai > gioKetThuc) {
        msg.innerText = `⛔ Ngoài thời gian điểm danh (${TIME_START} → ${TIME_END})`;
        return;
    }

    // Lấy vị trí GPS
    navigator.geolocation.getCurrentPosition(
        pos => {
            const record = {
                hoTen,
                truongTHPT,
                time: now.toLocaleString(),
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                deviceId
            };

            daDiemDanh.push(record);
            localStorage.setItem("diemdanh", JSON.stringify(daDiemDanh));

            msg.innerHTML = `✅ Điểm danh thành công<br>📍 (${record.lat.toFixed(6)}, ${record.lng.toFixed(6)})`;
        },
        () => { msg.innerText = "❌ Vui lòng bật GPS để điểm danh"; }
    );
}

// ===== ĐĂNG NHẬP QUẢN LÝ =====
window.loginAdmin = function() {
    const pw = prompt("Nhập mật khẩu quản lý:");
    if (pw === PASSWORD_ADMIN) {
        document.getElementById("btnXuat").style.display = "block";
        document.getElementById("adminSettings").style.display = "block";

        document.getElementById("timeStart").value = localStorage.getItem("TIME_START") || "18:00";
        document.getElementById("timeEnd").value   = localStorage.getItem("TIME_END") || "19:30";

        alert("✅ Đăng nhập quản lý thành công!");
    } else alert("❌ Mật khẩu không đúng!");
}

// ===== LƯU THỜI GIAN ĐIỂM DANH (CHỈ ADMIN) =====
window.saveTimeSettings = function() {
    const timeStartInput = document.getElementById("timeStart").value;
    const timeEndInput = document.getElementById("timeEnd").value;

    if(!timeStartInput || !timeEndInput){
        alert("❗ Vui lòng nhập đủ giờ bắt đầu và kết thúc");
        return;
    }

    // Kiểm tra hợp lệ
    if(toMinutes(timeEndInput) <= toMinutes(timeStartInput)){
        alert("❌ Giờ kết thúc phải sau giờ bắt đầu!");
        return;
    }

    localStorage.setItem("TIME_START", timeStartInput);
    localStorage.setItem("TIME_END", timeEndInput);

    alert(`✅ Thời gian điểm danh đã được lưu: ${timeStartInput} → ${timeEndInput}`);
}

// ===== XUẤT FILE EXCEL =====
window.xuatExcel = function() {
    const data = JSON.parse(localStorage.getItem("diemdanh")) || [];
    if(data.length===0){ alert("Chưa có dữ liệu điểm danh!"); return; }

    let csv = "Họ và tên,Trường THPT đã học,Thời gian,Vĩ độ,Kinh độ,Thiết bị\n";
    data.forEach(d=>{
        csv += `"${d.hoTen}","${d.truongTHPT}","${d.time}","${d.lat}","${d.lng}","${d.deviceId}"\n`;
    });

    const blob = new Blob(["\uFEFF"+csv], {type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `diem_danh_doan_vien_${new Date().toLocaleDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}
