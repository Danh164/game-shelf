# Danh Game Hub

Thư viện game của Danh164, chứa 9 liên kết game và bộ lọc tìm kiếm.

## Chạy local
Mở `index.html` trong trình duyệt.

## Deploy Vercel
Import repository vào Vercel, chọn Framework Preset: Other. Không cần build command hoặc cài đặt dependency. Trang tĩnh nằm ở thư mục gốc.

## Cập nhật game
Chỉnh mảng `games` trong `index.html` và đặt ảnh WebP tương ứng theo ID tại `assets/covers/`.

Uno FO: https://uno-sand-eta.vercel.app/?game=uno

Mèo Nổ: https://uno-sand-eta.vercel.app/?game=cats

Ma Sói: https://uno-sand-eta.vercel.app/?game=wolves

Trang có hai chế độ hiển thị thẻ và danh sách, lưu tùy chọn trên thiết bị.


Bộ lọc thể loại là các tab ngang có số lượng game, tự cập nhật theo tìm kiếm, yêu thích và chơi gần đây. Trên điện thoại có thể vuốt ngang thanh tab.



Thanh tab thể loại được ghim ở đầu màn hình khi cuộn danh sách; slider nổi bật vẫn hiển thị và giữ lịch chạy khi lọc theo thể loại trong thư viện tất cả game.

