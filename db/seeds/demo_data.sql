-- =============================================================
-- Demo seed data — patent management system
-- Run AFTER all migrations have been applied.
-- Passwords are bcrypt hash of "Password@123" (cost 12)
-- =============================================================

SET NAMES utf8mb4;
SET foreign_key_checks = 0;

-- ---------------------------------------------------------------
-- Users  (1 admin, 2 staff, 3 regular users)
-- ---------------------------------------------------------------
INSERT INTO users (id, email, password_hash, full_name, role) VALUES
(1, 'admin@patent.vn',   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlMJAs4eCw5mGimzFAU2CuK3O', 'Nguyễn Quản Trị',    'admin'),
(2, 'staff1@patent.vn',  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlMJAs4eCw5mGimzFAU2CuK3O', 'Trần Thị Nhân Viên', 'staff'),
(3, 'staff2@patent.vn',  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlMJAs4eCw5mGimzFAU2CuK3O', 'Lê Văn Chuyên Viên', 'staff'),
(4, 'user1@patent.vn',   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlMJAs4eCw5mGimzFAU2CuK3O', 'Phạm Minh Người Dùng','user'),
(5, 'user2@patent.vn',   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlMJAs4eCw5mGimzFAU2CuK3O', 'Hoàng Thị Bích',     'user'),
(6, 'user3@patent.vn',   '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlMJAs4eCw5mGimzFAU2CuK3O', 'Đặng Quốc Hùng',     'user')
ON DUPLICATE KEY UPDATE email = email;

-- ---------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------
INSERT INTO categories (id, name, description) VALUES
(1, 'Công nghệ thông tin',        'Phần mềm, phần cứng, mạng máy tính, trí tuệ nhân tạo'),
(2, 'Công nghệ sinh học',         'Kỹ thuật di truyền, vaccine, chế phẩm sinh học'),
(3, 'Năng lượng & Môi trường',    'Năng lượng tái tạo, xử lý chất thải, tiết kiệm năng lượng'),
(4, 'Cơ khí & Chế tạo máy',      'Động cơ, máy móc, robot công nghiệp'),
(5, 'Hóa chất & Vật liệu',       'Vật liệu mới, polyme, hóa chất công nghiệp'),
(6, 'Y tế & Dược phẩm',          'Thiết bị y tế, thuốc, quy trình điều trị'),
(7, 'Nông nghiệp & Thực phẩm',   'Giống cây trồng, công nghệ chế biến, bảo quản thực phẩm'),
(8, 'Điện tử & Viễn thông',      'Vi mạch, cảm biến, giao thức truyền thông')
ON DUPLICATE KEY UPDATE name = name;

-- ---------------------------------------------------------------
-- Authors
-- ---------------------------------------------------------------
INSERT INTO authors (id, full_name, email, organization) VALUES
( 1, 'GS.TS. Nguyễn Văn An',      'nvan.an@bkhn.edu.vn',        'Đại học Bách Khoa Hà Nội'),
( 2, 'PGS.TS. Trần Thị Bình',     'ttbinh@hust.edu.vn',          'Đại học Bách Khoa Hà Nội'),
( 3, 'TS. Lê Minh Cường',         'lmcuong@vnu.edu.vn',          'Đại học Quốc gia Hà Nội'),
( 4, 'ThS. Phạm Thị Dung',        'ptdung@ioit.ac.vn',           'Viện CNTT - Viện Hàn lâm KH&CN VN'),
( 5, 'TS. Hoàng Quốc Đạt',        'hqdat@vnua.edu.vn',           'Học viện Nông nghiệp Việt Nam'),
( 6, 'GS.TS. Vũ Thị Hoa',         'vthoa@hmu.edu.vn',            'Đại học Y Hà Nội'),
( 7, 'PGS.TS. Đỗ Mạnh Hùng',      'dmhung@ptit.edu.vn',          'Học viện Công nghệ Bưu chính Viễn thông'),
( 8, 'TS. Ngô Thị Kim',           'ntkim@rimf.org.vn',           'Viện Nghiên cứu Hải sản'),
( 9, 'ThS. Bùi Văn Long',         'bvlong@vast.ac.vn',           'Viện Hàn lâm Khoa học và Công nghệ VN'),
(10, 'TS. Đinh Thị Mai',          'dtmai@hnue.edu.vn',           'Đại học Sư phạm Hà Nội'),
(11, 'GS.TS. Phan Văn Nam',       'pvnam@hcmut.edu.vn',          'Đại học Bách Khoa TP.HCM'),
(12, 'TS. Lý Thị Oanh',           'ltoanh@ibt.ac.vn',            'Viện Công nghệ Sinh học'),
(13, 'ThS. Trương Minh Phúc',     'tmphuc@vinacomin.vn',         'Tập đoàn Công nghiệp Than - Khoáng sản VN'),
(14, 'PGS.TS. Cao Thị Quỳnh',     'ctquynh@tnut.edu.vn',         'Đại học Kỹ thuật Công nghiệp Thái Nguyên'),
(15, 'TS. Hà Văn Sơn',            'hvson@nihe.org.vn',           'Viện Vệ sinh Dịch tễ Trung ương')
ON DUPLICATE KEY UPDATE full_name = full_name;

-- ---------------------------------------------------------------
-- Patents (20 bằng sáng chế mẫu)
-- ---------------------------------------------------------------
INSERT INTO patents
    (id, patent_code, title, year, category_id, description, filing_date, grant_date, status, created_by, updated_by)
VALUES
(  1, 'VN1-2016-01234',
 'Hệ thống phát hiện xâm nhập mạng sử dụng học máy',
 2017, 1,
 'Phát minh mô tả một hệ thống phát hiện xâm nhập mạng máy tính dựa trên thuật toán học máy (Random Forest kết hợp SVM). Hệ thống phân tích lưu lượng mạng theo thời gian thực, phân loại tấn công với độ chính xác trên 98% và thời gian phản hồi dưới 50ms.',
 '2016-03-15', '2017-08-20', 'granted', 1, 2),

(  2, 'VN1-2018-05678',
 'Phương pháp sản xuất vaccine phòng cúm A/H5N1 tái tổ hợp',
 2019, 2,
 'Quy trình sản xuất vaccine phòng cúm gia cầm A/H5N1 sử dụng kỹ thuật tái tổ hợp DNA. Vaccine có hiệu lực bảo hộ trên 95% ở gia cầm, chi phí sản xuất thấp hơn 40% so với phương pháp trứng gà truyền thống.',
 '2018-06-10', '2019-11-05', 'granted', 1, 2),

(  3, 'VN1-2019-09012',
 'Thiết bị thu năng lượng từ chuyển động cơ học vi mô',
 2020, 3,
 'Thiết bị thu năng lượng áp điện từ rung động và chuyển động cơ học vi mô ứng dụng cho cảm biến IoT không dây. Hiệu suất chuyển đổi đạt 38%, kích thước 15×15×2 mm, có khả năng cung cấp điện liên tục 100µW cho các thiết bị cảm biến.',
 '2019-01-22', '2020-07-14', 'granted', 1, 3),

(  4, 'VN1-2017-03456',
 'Robot hàn tự động cho đường ống dưới nước',
 2018, 4,
 'Robot hàn tự động có khả năng thực hiện mối hàn chất lượng cao trên đường ống dưới nước ở độ sâu đến 300m. Sử dụng hệ thống định vị âm thanh học và camera 3D, đảm bảo mối hàn đạt tiêu chuẩn API 1104.',
 '2017-09-08', '2018-12-19', 'granted', 1, 2),

(  5, 'VN1-2020-11111',
 'Vật liệu composite nano carbon tăng cường độ bền cho kết cấu hàng không',
 2021, 5,
 'Vật liệu composite nền polymer gia cường bằng ống nano carbon đa vách (MWCNT) và sợi carbon. Độ bền kéo tăng 65% so với composite carbon truyền thống, khối lượng riêng giảm 18%, chịu được nhiệt độ làm việc liên tục đến 350°C.',
 '2020-04-17', '2021-09-30', 'granted', 1, 3),

(  6, 'VN1-2018-07890',
 'Hệ thống điện tâm đồ không dây 12 chuyển đạo tích hợp AI chẩn đoán',
 2019, 6,
 'Thiết bị ECG không dây 12 chuyển đạo thu nhỏ sử dụng điện cực khô, tích hợp mô hình deep learning phát hiện 27 loại rối loạn nhịp tim. Thời gian ghi và phân tích dưới 30 giây, độ nhạy 94%, độ đặc hiệu 97%.',
 '2018-11-03', '2019-08-15', 'granted', 1, 2),

(  7, 'VN1-2016-02222',
 'Giống lúa thuần VN-QS12 chịu hạn, ngắn ngày',
 2017, 7,
 'Giống lúa thuần VN-QS12 được chọn tạo bằng phương pháp lai hữu tính kết hợp chỉ thị phân tử. Thời gian sinh trưởng 95–100 ngày, chịu hạn ở giai đoạn đòng trỗ, năng suất đạt 6,5–7,2 tấn/ha trong điều kiện hạn chế nước tưới 30%.',
 '2016-07-14', '2017-12-20', 'granted', 1, 3),

(  8, 'VN1-2021-13579',
 'Giao thức truyền thông LoRaWAN tiết kiệm năng lượng cho mạng cảm biến nông nghiệp thông minh',
 2022, 8,
 'Giao thức mở rộng LoRaWAN tối ưu hóa lịch trình truyền dữ liệu theo điều kiện môi trường. Giảm tiêu thụ điện năng 45% so với LoRaWAN tiêu chuẩn, tăng tuổi thọ pin lên đến 7 năm, hỗ trợ tối đa 2000 nút cảm biến trên một cổng.',
 '2021-02-28', '2022-10-11', 'granted', 1, 2),

(  9, 'VN1-2019-24680',
 'Phương pháp tổng hợp xúc tác nano TiO₂ pha tạp nitrogen ứng dụng xử lý nước thải',
 2020, 5,
 'Quy trình tổng hợp nano TiO₂ pha tạp nitrogen bằng phương pháp thủy nhiệt. Xúc tác hoạt động hiệu quả dưới ánh sáng nhìn thấy, phân hủy 99% thuốc nhuộm azo trong 60 phút, tái sử dụng được trên 10 chu kỳ mà không giảm hoạt tính.',
 '2019-05-06', '2020-11-25', 'granted', 1, 3),

( 10, 'VN1-2022-15000',
 'Nền tảng blockchain quản lý chuỗi cung ứng dược phẩm',
 2023, 1,
 'Hệ thống blockchain permissioned (Hyperledger Fabric) theo dõi toàn bộ vòng đời thuốc từ nhà sản xuất đến bệnh nhân. Tích hợp mã QR chống giả mạo, xác thực trong 2 giây, giảm tỷ lệ thuốc giả lưu thông xuống dưới 0,01% trong thử nghiệm thực địa.',
 '2022-08-19', '2023-05-30', 'granted', 2, 2),

( 11, 'VN1-2020-31415',
 'Kỹ thuật CRISPR-Cas9 tăng cường khả năng kháng bệnh bạc lá lúa',
 2021, 2,
 'Ứng dụng hệ thống CRISPR-Cas9 chỉnh sửa gene OsSWEET14 của lúa để tăng cường khả năng kháng bệnh bạc lá (Xanthomonas oryzae pv. oryzae). Cây lúa chỉnh sửa không mang transgene, duy trì năng suất tương đương giống gốc trong điều kiện nhiễm bệnh tự nhiên.',
 '2020-10-13', '2021-07-07', 'granted', 2, 3),

( 12, 'VN1-2021-27182',
 'Bộ chuyển đổi DC-DC hai chiều hiệu suất cao cho xe điện',
 2022, 4,
 'Bộ chuyển đổi DC-DC hai chiều cách ly sử dụng cầu H đôi với điều chế phase-shift. Hiệu suất đỉnh 97,5% ở công suất 10 kW, dải điện áp đầu vào 200–450V, hỗ trợ chế độ nạp pin V2G (Vehicle-to-Grid) theo chuẩn IEC 61851.',
 '2021-06-25', '2022-04-18', 'granted', 2, 2),

( 13, 'VN1-2017-41421',
 'Hợp chất kháng viêm mới từ cây Hoàng liên gai (Berberis julianae)',
 2018, 6,
 'Phân lập và tổng hợp bán phần hợp chất alkaloid mới BJA-17 từ vỏ rễ Hoàng liên gai. BJA-17 ức chế sản xuất IL-6 và TNF-α với IC₅₀ = 0,8 µM, thấp hơn 5 lần so với Indomethacin, độc tính trên tế bào thấp (CC₅₀ > 100 µM).',
 '2017-03-30', '2018-10-12', 'granted', 2, 3),

( 14, 'VN1-2023-50000',
 'Hệ thống lưu trữ năng lượng bằng bánh đà siêu dẫn cho lưới điện',
 2024, 3,
 'Hệ thống lưu trữ năng lượng flywheel sử dụng vòng bi siêu dẫn YBCO ở nhiệt độ 77K. Năng lượng lưu trữ 5 kWh, công suất phóng 50 kW, tỷ lệ tự phóng điện dưới 1%/giờ, tuổi thọ trên 20 năm không cần bảo trì cơ học.',
 '2023-01-10', NULL, 'pending', 2, 2),

( 15, 'VN1-2018-61803',
 'Phương pháp sản xuất vật liệu hấp thụ âm thanh từ xơ dừa tái chế',
 2019, 5,
 'Quy trình chế tạo tấm hấp thụ âm thanh từ xơ dừa phế phẩm kết hợp nhựa PLA sinh học. Hệ số hấp thụ âm trung bình 0,85 ở dải 500–4000 Hz, khả năng phân hủy sinh học hoàn toàn trong 18 tháng, chi phí thấp hơn vật liệu cùng loại 60%.',
 '2018-09-22', '2019-06-04', 'granted', 2, 3),

( 16, 'VN1-2022-71828',
 'Ứng dụng học sâu nhận dạng sâu bệnh cây cà phê qua ảnh drone',
 2023, 7,
 'Hệ thống phát hiện sâu bệnh cây cà phê sử dụng ảnh chụp từ UAV và mô hình EfficientDet-D4 tùy chỉnh. Phát hiện 12 loại sâu bệnh phổ biến với mAP@0.5 = 91,3%, xử lý 1 ha/15 phút, tích hợp bản đồ nhiệt GIS cho khuyến nghị phun thuốc chính xác.',
 '2022-05-07', '2023-02-14', 'granted', 2, 2),

( 17, 'VN1-2019-31416',
 'Màng lọc nước nanofiltration từ graphene oxide chức năng hóa',
 2020, 5,
 'Màng lọc nanofiltration chế tạo từ graphene oxide chức năng hóa bằng nhóm amine. Thông lượng nước 85 L/m²·h ở 4 bar, loại bỏ >99% ion kim loại nặng Pb²⁺, Cd²⁺, As³⁺ và >95% kháng sinh, ổn định trong môi trường pH 2–12.',
 '2019-08-19', '2020-05-27', 'granted', 2, 3),

( 18, 'VN1-2023-99999',
 'Chip vi lỏng chẩn đoán nhanh bệnh sốt xuất huyết Dengue',
 2024, 8,
 'Vi chip microfluidic tích hợp khuếch đại đẳng nhiệt LAMP và đầu dò điện hóa phát hiện RNA virus Dengue trong 25 phút. Giới hạn phát hiện 10 copy/mL, phân biệt 4 serotype, không cần thiết bị phòng xét nghiệm, chi phí mỗi xét nghiệm dưới 50.000 VNĐ.',
 '2023-07-03', NULL, 'pending', 1, 1),

( 19, 'VN1-2016-14142',
 'Bê tông tự lèn cường độ cao sử dụng tro bay địa nhiệt',
 2017, 5,
 'Thành phần bê tông tự lèn (SCC) sử dụng tro bay địa nhiệt thay thế 30% xi măng, kết hợp silica fume và siêu dẻo thế hệ 3. Cường độ nén 28 ngày đạt 80 MPa, độ chảy xòe 680 mm, thấm clorua theo ASTM C1202 < 500 Coulombs.',
 '2016-11-14', '2017-07-28', 'granted', 2, 3),

( 20, 'VN1-2021-26535',
 'Hệ thống giám sát sức khỏe cầu cống thời gian thực bằng cảm biến quang sợi phân tán',
 2022, 8,
 'Hệ thống SHM (Structural Health Monitoring) sử dụng cảm biến Brillouin phân tán đo biến dạng và nhiệt độ dọc toàn bộ kết cấu cầu. Phân giải không gian 0,5 m, phân giải biến dạng 20 µε, phát cảnh báo tự động khi phát hiện bất thường, lưu trữ và hiển thị trên GIS.',
 '2021-11-30', '2022-12-08', 'granted', 2, 2)
ON DUPLICATE KEY UPDATE title = title;

-- ---------------------------------------------------------------
-- Patent–Author links
-- ---------------------------------------------------------------
INSERT INTO patent_authors (patent_id, author_id, contribution_order) VALUES
-- P1: AI intrusion detection
(1,  1, 1), (1,  4, 2), (1,  7, 3),
-- P2: H5N1 vaccine
(2,  6, 1), (2, 12, 2), (2, 15, 3),
-- P3: Energy harvesting
(3,  2, 1), (3,  9, 2),
-- P4: Underwater welding robot
(4,  1, 1), (4, 14, 2),
-- P5: Nano carbon composite
(5, 11, 1), (5,  2, 2), (5, 13, 3),
-- P6: ECG AI
(6,  6, 1), (6,  3, 2),
-- P7: Rice variety VN-QS12
(7,  5, 1), (7,  8, 2),
-- P8: LoRaWAN protocol
(8,  7, 1), (8,  4, 2),
-- P9: TiO2 catalyst
(9,  2, 1), (9,  9, 2), (9, 13, 3),
-- P10: Pharma blockchain
(10, 3, 1), (10, 4, 2),
-- P11: CRISPR rice
(11, 5, 1), (11, 12, 2),
-- P12: DC-DC converter
(12, 14, 1), (12, 11, 2),
-- P13: Anti-inflammatory compound
(13, 6, 1), (13, 15, 2), (13, 10, 3),
-- P14: Flywheel storage
(14, 2, 1), (14, 9, 2),
-- P15: Acoustic material from coir
(15, 11, 1), (15, 13, 2),
-- P16: Coffee disease AI
(16, 5, 1), (16, 3, 2), (16, 4, 3),
-- P17: Graphene oxide membrane
(17, 2, 1), (17, 9, 2),
-- P18: Dengue microfluidic chip
(18, 6, 1), (18, 7, 2), (18, 15, 3),
-- P19: Self-compacting concrete
(19, 14, 1), (19, 13, 2),
-- P20: Bridge health monitoring
(20, 7, 1), (20, 1, 2)
ON DUPLICATE KEY UPDATE contribution_order = contribution_order;

-- ---------------------------------------------------------------
-- Sample audit log entries
-- ---------------------------------------------------------------
INSERT INTO audit_logs (user_id, action, resource_type, resource_id, old_data, new_data, ip_address) VALUES
(1, 'LOGIN',  'user', 1, NULL, NULL, '127.0.0.1'),
(1, 'CREATE', 'patent', 1, NULL,
 '{"patent_code":"VN1-2016-01234","title":"Hệ thống phát hiện xâm nhập mạng sử dụng học máy","year":2017}',
 '127.0.0.1'),
(2, 'LOGIN',  'user', 2, NULL, NULL, '192.168.1.10'),
(2, 'CREATE', 'patent', 10, NULL,
 '{"patent_code":"VN1-2022-15000","title":"Nền tảng blockchain quản lý chuỗi cung ứng dược phẩm","year":2023}',
 '192.168.1.10');

SET foreign_key_checks = 1;
