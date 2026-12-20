import type { KnowledgeArticle } from "../types";

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  // HOA ẤN
  {
    id: "hoa-3-nhom",
    discipline: "hoa-an",
    category: "Nền tảng hình thái",
    title: "Ba nhóm vân tay cơ bản: Cung, Móc và Xoáy",
    summary: "Phân loại nền tảng theo hệ thống Henry dựa trên cấu trúc dòng vân và số lượng giao điểm tam giác (delta).",
    scientificNote:
      "Hệ thống phân loại sinh trắc học (dermatoglyphics) chia vân tay thành 3 nhóm lớn dựa trên hình học thuần túy, hình thành từ tuần 13–19 của thai kỳ và ổn định suốt đời.",
    traditionalNote:
      "Trong văn hóa dân gian Á Đông, người xưa hay ví 'một hoa tay' là vân xoáy, 'nhiều vân móc' gắn với sự linh hoạt và 'vân cung' gợi nhắc tính ổn định.",
    readTime: "4 phút đọc",
    details: [
      "Vân hình cung (Arch – A): Không có delta, đường vân đi từ bên này sang bên kia tạo dáng sóng nhô ở giữa (chiếm khoảng 5%).",
      "Vân dạng móc (Loop – L): Có 1 tâm vân và 1 delta, đường vân đi vào và vòng ra cùng một phía (phổ biến nhất, khoảng 60–65%).",
      "Vân dạng xoáy (Whorl – W): Có tối thiểu 2 delta, đường vân tạo vòng tròn, xoắn ốc hoặc xoáy kép bao quanh tâm (khoảng 30–35%).",
    ],
  },
  {
    id: "hoa-8-dang",
    discipline: "hoa-an",
    category: "Phân loại chi tiết",
    title: "Tám dạng vân tay chi tiết & 10 đầu ngón tay",
    summary: "Từ cung đơn, cung lều đến móc xuôi, móc ngược, xoáy tâm tròn, xoáy bầu dục, xoáy kép và xoáy túi bên.",
    scientificNote:
      "Việc khảo sát đồng thời cả 10 đầu ngón tay giúp lập biểu đồ phân bố hình thái chính xác hơn so với quan sát đơn lẻ một ngón.",
    traditionalNote:
      "Tài liệu dân gian xem ngón cái tượng trưng cho ý chí chủ động, ngón trỏ gắn với định hướng, trong khi các ngón còn lại mô tả góc nhìn cảm xúc và thực thi.",
    readTime: "6 phút đọc",
    details: [
      "Nhóm Cung: Cung đơn (Plain Arch) và Cung lều (Tented Arch).",
      "Nhóm Móc: Móc xuôi hướng ngón út (Ulnar Loop) và Móc ngược hướng ngón cái (Radial Loop).",
      "Nhóm Xoáy: Xoáy tâm tròn/bầu dục (Whorl), Xoáy kép (Twin/Double Loop), Xoáy túi trung tâm (Central Pocket), Xoáy hỗn hợp (Accidental).",
    ],
  },
  {
    id: "hoa-chi-so",
    discipline: "hoa-an",
    category: "Chỉ số đo lường",
    title: "Tâm vân, Delta và các chỉ số TFRC, PII, Dankmeijer, Furuhata, góc ATD",
    summary: "Giải thích ý nghĩa hình học của các chỉ số thống kê thường gặp trong nghiên cứu sinh trắc dấu vân.",
    scientificNote:
      "TFRC là tổng số đường vân trên 10 ngón từ tâm đến delta; PII đo mức độ phức tạp hoa văn (Arch=0, Loop=1, Whorl=2). Dankmeijer (A/W × 100) và Furuhata (W/L × 100) dùng so sánh quần thể. Góc ATD đo góc nối ba giao điểm a, t, d trên lòng bàn tay.",
    traditionalNote:
      "Các chỉ số này hoàn toàn là đại lượng thống kê hình thái — không phải thang đo IQ, tài năng bẩm sinh hay định mệnh cố định.",
    readTime: "5 phút đọc",
    details: [
      "TFRC (Total Finger Ridge Count): Tổng số đường vân giao cắt đoạn thẳng nối Core – Delta trên 10 ngón.",
      "PII (Pattern Intensity Index): Tổng số delta trên 10 đầu ngón tay (giá trị dao động từ 0 đến 20).",
      "Dankmeijer & Furuhata: Tỷ lệ so sánh giữa nhóm Cung, Móc và Xoáy dùng trong nhân trắc học.",
      "So sánh tay trái – tay phải: Cho thấy mức độ đối xứng hình thái giữa hai bàn tay (chỉ số bất đối xứng dao động).",
    ],
  },
  // THỦ ẤN
  {
    id: "thu-8-duong",
    discipline: "thu-an",
    category: "Đường chỉ chính",
    title: "Tám đường chỉ tay chính và Minh Đường",
    summary: "Nhận diện vị trí thực tế của đường Sinh mệnh, Trí tuệ, Tình cảm, Sự nghiệp, Thái dương, Hôn nhân, Kiện khang và Đoạn chưởng.",
    scientificNote:
      "Các nếp gấp lòng bàn tay hình thành theo cơ chế vận động gập mở của xương và khớp tay cùng cấu trúc di truyền da.",
    traditionalNote:
      "Thủ tướng học cổ điển đọc song song độ rõ, hướng chạy, điểm giao cắt của 8 đường và khoảng trũng trung tâm (Minh Đường) để suy ngẫm về nếp sống và xu hướng hành động.",
    readTime: "6 phút đọc",
    details: [
      "Sinh mệnh (Sinh đạo): Vòng quanh gò Kim Tinh, biểu trưng truyền thống cho nhịp sinh hoạt và sức bền thể lực.",
      "Trí tuệ (Trí đạo): Cắt ngang lòng bàn tay, gợi ý phong cách tư duy thực tế hay bay bổng.",
      "Tình cảm (Tâm đạo): Dưới gốc các ngón tay, liên hệ cách bộc lộ cảm xúc và quan hệ cá nhân.",
      "Sự nghiệp (Định mệnh), Thái dương, Hôn nhân, Kiện khang và Đoạn chưởng (Simian crease).",
    ],
  },
  {
    id: "thu-cuu-cung",
    discipline: "thu-an",
    category: "Cửu cung & Gò bàn tay",
    title: "Cửu cung, Thất – Bát gò và vùng trũng Minh Đường",
    summary: "Hệ quy chiếu truyền thống chia lòng bàn tay thành các vùng mô cơ (gò) tương ứng với hành tinh và bát quái.",
    scientificNote:
      "Các gò trên lòng bàn tay thực chất là khối cơ mô cái (thenar), mô út (hypothenar) và đệm mô dưới khớp ngón tay.",
    traditionalNote:
      "Quan sát độ đầy đặn, cân đối và sắc da giữa các gò (Mộc tinh, Thổ tinh, Thái dương, Thủy tinh, Hỏa tinh dương/âm, Kim tinh, Thái âm) kết hợp Minh Đường thông thoáng.",
    readTime: "5 phút đọc",
    details: [
      "Gò Mộc tinh (dưới ngón trỏ) · Gò Thổ tinh (dưới ngón giữa) · Gò Thái dương (dưới ngón áp út).",
      "Gò Thủy tinh (dưới ngón út) · Gò Kim tinh (gốc ngón cái) · Gò Thái âm (mép ngoài đối diện gò Kim tinh).",
      "Hai vùng Hỏa tinh (đối diện nhau hai bên rìa) và trung tâm Minh Đường.",
    ],
  },
  {
    id: "thu-ngu-hanh",
    discipline: "thu-an",
    category: "Tỷ lệ bàn tay",
    title: "Năm dáng bàn tay Ngũ Hành: Kim, Mộc, Thủy, Hỏa, Thổ",
    summary: "Cách phân nhóm tỷ lệ giữa chiều dài lòng bàn tay và chiều dài ngón tay theo cổ thư.",
    scientificNote:
      "Tỷ lệ khung xương bàn tay khác nhau tự nhiên theo di truyền nhân trắc học từng cá nhân.",
    traditionalNote:
      "Mỗi dáng tay ngũ hành được ví như một phong thái ứng xử khác nhau — luôn bao hàm cả ưu thế lẫn điều cần rèn giũa cân bằng.",
    readTime: "4 phút đọc",
    details: [
      "Bàn tay Kim: Lòng vuông vừa, ngón vừa phải, khớp ngay ngắn — đề cao trật tự và nguyên tắc.",
      "Bàn tay Mộc: Thon dài, ngón thanh mảnh — giàu sức quan sát và suy tư sâu lắng.",
      "Bàn tay Thủy: Mềm mại, tròn đầy — nhạy bén cảm xúc, linh hoạt thích ứng.",
      "Bàn tay Hỏa: Lòng thuôn dài, ngón ngắn hơn lòng — nhiệt huyết, nhanh nhạy hành động.",
      "Bàn tay Thổ: Lòng vuông rộng, ngón ngắn vững chắc — thực tế, bền bỉ và đáng tin cậy.",
    ],
  },
  // DIỆN ẤN
  {
    id: "dien-tam-dinh",
    discipline: "dien-an",
    category: "Bố cục tỷ lệ",
    title: "Tam Đình, Ngũ Nhạc và Tứ Độc",
    summary: "Khung tỷ lệ kinh điển chia gương mặt thành ba phần dọc và các điểm nổi – rãnh dẫn theo nhân tướng học cổ điển.",
    scientificNote:
      "Tỷ lệ ba tầng mặt (trán – mũi – cằm) thường được sử dụng trong nghệ thuật hội họa, điêu khắc và nhân trắc học gương mặt.",
    traditionalNote:
      "Tam đình tượng trưng cho ba chặng thời gian (Thượng đình – tuổi trẻ, Trung đình – trung niên, Hạ đình – hậu vận). Ngũ nhạc là 5 điểm cao (trán, cằm, mũi, hai gò má); Tứ độc là 4 vùng mạch (tai, mắt, mũi, miệng).",
    readTime: "5 phút đọc",
    details: [
      "Thượng đình: Từ chân tóc đến ấn đường (đầu lông mày).",
      "Trung đình: Từ ấn đường đến chuẩn đầu (đầu mũi).",
      "Hạ đình: Từ nhân trung đến hết cằm (địa các).",
      "Ngũ nhạc triều quy: Năm điểm cao hài hòa hướng về Trung nhạc (sống mũi).",
    ],
  },
  {
    id: "dien-ngu-quan",
    discipline: "dien-an",
    category: "Ngũ quan",
    title: "Ngũ Quan: Tai, Mày, Mắt, Mũi, Miệng",
    summary: "Tên gọi cổ điển và phương pháp quan sát hài hòa của năm bộ phận cốt lõi trên khuôn mặt.",
    scientificNote:
      "Mỗi nét trên gương mặt chịu ảnh hưởng bởi cấu trúc xương hàm, cơ mặt, biểu cảm quen thuộc và quá trình lão hóa tự nhiên.",
    traditionalNote:
      "Cổ nhân gọi Tai (Thái thính quan), Mày (Bảo thọ quan), Mắt (Giám sát quan), Mũi (Thẩm biện quan), Miệng (Xuất nạp quan). Sự hài hòa tổng thể quan trọng hơn từng nét đơn lẻ.",
    readTime: "5 phút đọc",
    details: [
      "Tai (Thái thính quan): Gắn với khả năng lắng nghe và nền tảng gia đình thời nhỏ.",
      "Mày (Bảo thọ quan): Phản ánh khí sắc, sự điềm tĩnh và cách kết nối bạn bè.",
      "Mắt (Giám sát quan): Thần thái ánh nhìn, sự minh mẫn và tập trung.",
      "Mũi (Thẩm biện quan) & Miệng (Xuất nạp quan): Khả năng cân nhắc, giao tiếp và giữ gìn kỷ luật bản thân.",
    ],
  },
  {
    id: "dien-thap-nhi-cung",
    discipline: "dien-an",
    category: "Hệ thống cổ thư",
    title: "Thập Nhị Cung và Bách Tuế Lưu Niên",
    summary: "Bản đồ 12 cung biểu trưng trên khuôn mặt và cách đọc đồ hình 100 năm mang tính văn hóa – triết lý.",
    scientificNote:
      "Đây là hệ thống biểu tượng văn hóa truyền thống, không mang tính tiên tri khoa học về thời điểm xảy ra sự kiện đời người.",
    traditionalNote:
      "Thập Nhị Cung gồm Mệnh, Tài bạch, Huynh đệ, Điền trạch, Tử nữ, Nô bộc, Thê thiếp, Tật ách, Thiên di, Quan lộc, Phúc đức và Phụ mẫu — giúp người đọc soi chiếu các mối quan hệ và trách nhiệm sống.",
    readTime: "7 phút đọc",
    details: [
      "Ấn đường là Cung Mệnh — khuyên giữ tâm trí thư thái, bớt cau có.",
      "Chuẩn đầu là Cung Tài bạch — tượng trưng cho năng lực quản trị nguồn lực.",
      "Bách Tuế Lưu Niên phân bố các mốc tuổi dọc theo tai, trán, mày, mắt, mũi, miệng và cằm để nhắc nhở giữ gìn sức khỏe theo từng chặng.",
    ],
  },
];

export const DISCLAIMER_TEXT =
  "Luận giải tham khảo – mang tính giáo dục và giải trí. Dữ liệu hình ảnh quan sát được tách biệt rõ với diễn giải nhân tướng học truyền thống; không dùng để chẩn đoán sức khỏe, đo lường IQ hay khẳng định số phận cố định.";

export const HOA_AN_FINGERS = [
  "Ngón cái",
  "Ngón trỏ",
  "Ngón giữa",
  "Ngón áp út",
  "Ngón út",
];

export const MANUAL_PALM_OPTIONS = {
  handElements: [
    "Bàn tay Kim (vuông vừa, ngón ngay ngắn)",
    "Bàn tay Mộc (thon dài, ngón thanh)",
    "Bàn tay Thủy (mềm mại, tròn đầy)",
    "Bàn tay Hỏa (lòng dài, ngón ngắn hơn lòng)",
    "Bàn tay Thổ (lòng vuông rộng, ngón ngắn chắc)",
  ],
  lifeLines: [
    "Dài, rõ nét và ôm trọn gò Kim tinh",
    "Ngắn hơn hoặc dừng ở giữa lòng bàn tay",
    "Cong rộng về phía giữa Minh Đường",
    "Có nhiều đường nhánh mảnh hướng lên trên",
    "Đôi chỗ mờ hoặc có đoạn đứt quãng nhỏ",
  ],
  headLines: [
    "Thẳng ngang, liền mạch về rìa bàn tay",
    "Cong nhẹ đi xuống hướng gò Thái âm",
    "Bắt đầu tách rời khỏi đường Sinh mệnh",
    "Bắt đầu nối liền cùng đường Sinh mệnh một đoạn",
    "Ngắn, rõ nét và dứt khoát",
  ],
  heartLines: [
    "Cong sâu hướng về gốc ngón trỏ (gò Mộc tinh)",
    "Đi gần thẳng về khoảng giữa ngón trỏ và ngón giữa",
    "Có nhiều nhánh nhỏ ở phần cuối",
    "Mảnh, rõ nét và tương đối đều đặn",
    "Đậm sâu và kéo dài gần ngang bàn tay",
  ],
  fateLines: [
    "Thẳng rõ từ cổ tay đi lên gò Thổ tinh",
    "Bắt đầu từ giữa lòng bàn tay (Minh Đường)",
    "Bắt đầu nghiêng từ phía gò Thái âm",
    "Mờ nhạt hoặc đứt đoạn ở vài vị trí",
    "Khó nhận thấy / không rõ đường Định mệnh",
  ],
  mounts: [
    "Gò Kim tinh đầy đặn",
    "Gò Mộc tinh nổi rõ",
    "Gò Thái dương và Thủy tinh cân đối",
    "Gò Thái âm mềm và rộng",
    "Minh Đường thoáng, các gò tương đối bằng nhau",
  ],
};
