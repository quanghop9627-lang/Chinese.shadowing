# Chinese Shadowing – bản 1.0

## Có gì trong bản này?
- Nhúng video YouTube bằng link.
- Nhập phụ đề từng câu theo mốc thời gian.
- Hiện chữ Hán, pinyin và nghĩa tiếng Việt.
- Chọn câu để nhảy đến thời điểm tương ứng.
- Tốc độ phát, lặp câu, lưu câu vào kho trên thiết bị.
- Có thể cài như PWA trên iPhone khi được host bằng HTTPS.

## Chạy thử trên máy tính
1. Giải nén thư mục.
2. Mở Terminal/Command Prompt tại thư mục.
3. Chạy: `python -m http.server 8000`
4. Mở `http://localhost:8000` trên trình duyệt.

Lưu ý: mở trực tiếp file index.html vẫn có thể xem giao diện nhưng PWA/service worker cần HTTP/HTTPS.

## Đưa lên iPhone
Cách dễ nhất là đăng tải toàn bộ 5 file lên một dịch vụ hosting HTTPS tĩnh (ví dụ GitHub Pages).
Sau đó:
1. Mở URL website bằng Safari trên iPhone.
2. Chạm nút Chia sẻ.
3. Chọn “Thêm vào MH chính” / “Add to Home Screen”.
4. Mở biểu tượng Chinese Shadowing ngoài màn hình.

## Cách dùng
1. Dán link YouTube rồi bấm “Mở video”.
2. Nhập phụ đề theo mẫu:
   `12|15|你在做什么？|Nǐ zài zuò shénme?|Bạn đang làm gì?`
   - 12: giây bắt đầu
   - 15: giây kết thúc
   - Các trường cách nhau bằng dấu `|`
3. Bấm “Tải phụ đề”.
4. Chọn câu, chỉnh tốc độ và bấm “Nghe câu”.
5. Bấm “Lặp câu” để phát lặp đoạn câu đang chọn.

## Giới hạn quan trọng
- Ứng dụng không tự lấy phụ đề từ mọi video YouTube. Cần tự nhập phụ đề có mốc thời gian ở phiên bản này.
- Một số video không cho phép nhúng; hãy thử video khác.
- Phát video YouTube cần internet.
- Lưu câu dùng localStorage của trình duyệt trên thiết bị đó; không tự đồng bộ giữa các máy.
- iOS có thể hạn chế phát nền và tự phát video; hãy nhấn nút phát thủ công.
- Đây là bản nền tảng, chưa có nhận dạng giọng nói hay chấm điểm phát âm AI.
