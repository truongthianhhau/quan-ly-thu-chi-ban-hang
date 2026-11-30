# 📒 Sổ Thu Chi Cửa Hàng

Web app đơn giản giúp **cửa hàng nhỏ lẻ** (tạp hóa, quán nước, shop online…) ghi chép thu chi hằng ngày và biết ngay mình đang **lãi hay lỗ**.

Không cần cài đặt, không cần server, không cần tài khoản: mở là dùng, chạy tốt trên cả máy tính và điện thoại.

## ✨ Tính năng

- **Ghi thu / chi** nhanh: số tiền (tự thêm dấu chấm hàng nghìn), danh mục, ngày, ghi chú
- **Tổng quan theo tháng**: tổng thu, tổng chi, lãi/lỗ, và lãi/lỗ trong ngày hôm nay
- **Biểu đồ thu chi theo từng ngày** trong tháng
- **Thống kê chi theo danh mục** (nhập hàng, mặt bằng, điện nước, lương…)
- **Tìm kiếm và lọc** giao dịch theo loại hoặc ghi chú
- **Sửa / xóa** giao dịch
- **Xuất Excel (CSV)** theo tháng, đọc đúng tiếng Việt
- **Sao lưu / khôi phục** toàn bộ dữ liệu bằng file JSON

## 🚀 Cách dùng

### Cách 1: Mở trực tiếp
1. Tải repo về (nút **Code → Download ZIP**) và giải nén.
2. Mở file `index.html` bằng Chrome, Edge hoặc Firefox.

### Cách 2: Đưa lên mạng miễn phí bằng GitHub Pages
1. Vào **Settings → Pages** của repo.
2. Mục **Source** chọn **Deploy from a branch**, branch `main`, thư mục `/ (root)`, rồi bấm **Save**.
3. Sau khoảng 1 phút, app có địa chỉ dạng `https://<tên-tài-khoản>.github.io/quan-ly-thu-chi-ban-hang/`.

> GitHub Pages miễn phí yêu cầu repo ở chế độ **Public** (hoặc tài khoản trả phí).

## 💾 Dữ liệu được lưu ở đâu?

Dữ liệu được lưu trong **trình duyệt** (localStorage) của chính máy bạn, không gửi đi đâu cả. Vì vậy:

- Đổi máy hoặc đổi trình duyệt sẽ **không thấy** dữ liệu cũ. Hãy dùng **Sao lưu** rồi **Khôi phục** trên máy mới.
- Xóa lịch sử / dữ liệu duyệt web có thể làm **mất dữ liệu**. Nên sao lưu định kỳ, ví dụ mỗi tuần.

## 🗂 Cấu trúc thư mục

```
├── index.html   # Giao diện
├── style.css    # Định dạng, responsive cho điện thoại
├── app.js       # Toàn bộ logic: lưu trữ, tính toán, biểu đồ, xuất file
└── README.md
```

## 🛠 Công nghệ

HTML, CSS, JavaScript thuần: không framework, không thư viện ngoài.

## 📌 Kế hoạch phát triển

Xem các việc sắp làm trong tab [Issues](../../issues).
