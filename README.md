# Danh Game Shelf

Thư viện game web dùng chung mã nguồn cho Vercel, Android và iOS (Capacitor).

## Android — APK tự động

1. Mở [Actions](https://github.com/Danh164/game-shelf/actions).
2. Chọn **Android APK**, mở lần chạy thành công gần nhất.
3. Tải artifact `danh-game-shelf-apk-<run-number>`, giải nén và cài APK trên điện thoại Android. Kiểm tra SHA-256 nếu cần.
4. Workflow chạy mỗi khi push lên `main` hoặc khi chọn **Run workflow**. Artifact được giữ 30 ngày.

APK là bản debug để thử nghiệm, không dùng để phát hành lên Google Play. Khóa debug của các runner có thể khác nhau; nếu Android báo xung đột chữ ký khi cập nhật, sao lưu dữ liệu cần thiết trước khi gỡ bản cũ. Phát hành production cần thiết lập keystore riêng và giữ bí mật khóa ký.

## Phát triển

Yêu cầu Node.js 22 trở lên (khuyên dùng 24).

```sh
npm ci
npm test
npm run build:web
```

Vercel dùng thư mục `dist-web`, chỉ chứa bản web; không thay đổi logic web hiện có.

### Android

Cài Android Studio, JDK 21, Android SDK 36 và Build Tools 36.0.0.

```sh
npm run mobile:android
npm run open:android
# Hoặc build APK debug bằng dòng lệnh
cd android
./gradlew :app:assembleDebug
```

APK nằm ở `android/app/build/outputs/apk/debug/app-debug.apk`. Trên Windows dùng `gradlew.bat`.

### iOS

Dùng macOS với Xcode tương thích Capacitor 8, chạy:

```sh
npm ci
npm run mobile:ios
npm run open:ios
```

Chọn Team và cấu hình Signing & Capabilities trong Xcode để chạy trên iPhone thật hoặc archive/TestFlight. Bundle ID mặc định: `com.danh164.gameshelf`. Chưa cấu hình chứng chỉ hoặc phân phối App Store.

## Kiến trúc

- `index.html`, `assets/`: nguồn chung; danh mục game chỉ cần cập nhật một nơi.
- `mobile/`: JavaScript native bridge, CSS thích ứng vùng an toàn, thanh điều hướng di động, icon.
- `scripts/prepare-native.mjs`: tự tạo dự án Android/iOS, icon/splash và đồng bộ Capacitor.
- `android/`, `ios/`, `www/`, `dist-web/`: được tạo từ các script, không lưu vào Git. Cấu hình native lâu dài nên được khai báo trong script để CI tái tạo được.

App đóng gói giao diện thư viện cục bộ; game vẫn tải từ các website riêng và cần Internet. Khả năng chạy trong iframe/WebView phụ thuộc từng game, quyền nhúng, cookie và thiết bị. Khi game không chạy được trong WebView, có thể mở bằng trình duyệt bên ngoài. Kiểm thử trên thiết bị thật trước khi phát hành.
