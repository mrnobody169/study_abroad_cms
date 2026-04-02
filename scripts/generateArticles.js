import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Very detailed content blocks to assemble 3000-5000 word articles
const introBlocks = [
  "Trong những năm gần đây, Hàn Quốc ngày càng trở thành điểm đến lý tưởng cho du học sinh Việt Nam. Sự phát triển mạnh mẽ của kinh tế, văn hóa (làn sóng Hallyu), hệ thống giáo dục tiên tiến cùng vô vàn cơ hội việc làm đã thu hút hàng ngàn học sinh đến đây mỗi năm. \n\n",
  "Lựa chọn du học chưa bao giờ là một quyết định dễ dàng; nó không chỉ cần sự chuẩn bị về mặt tài chính mà còn đòi hỏi một chiến lược rõ ràng từ đầu. Đối với Hàn Quốc, việc nắm rõ quy trình từ xin visa, chứng minh tài chính đến chọn trường đều đóng vai trò then chốt quyết định thành công. \n\n",
  "Hàn Quốc không chỉ mang lại một bằng cấp danh giá mà còn là một môi trường sống đa dạng, năng động và an toàn. Tuy nhiên, đằng sau bề nổi hào nhoáng là vô vàn thử thách mà chỉ những ai thực sự chuẩn bị kỹ lưỡng mới có thể vượt qua. \n\n"
];

const section1Blocks = [
  "## 1. Tại sao nên chọn Hàn Quốc?\n\nChất lượng giáo dục xuất sắc: Các trường đại học tại Hàn Quốc luôn nằm trong top đầu Châu Á và quốc tế. Cơ sở vật chất vượt trội, đội ngũ giảng viên giàu kinh nghiệm, cùng với môi trường nghiên cứu chuyên sâu đã tạo nên một chuẩn mực mới trong giáo dục. Hàng loạt trường đại học thuộc khối SKY (Seoul National University, Korea University, Yonsei University) liên tục sản sinh ra những nhân tài đẳng cấp thế giới.\n\nChi phí hợp lý: So với Anh, Mỹ hay Úc, chi phí du học Hàn Quốc rẻ hơn rất nhiều, chỉ bằng khoảng 1/3. Các gói học bổng đa dạng từ chính phủ và các trường cũng góp phần giảm bớt gánh nặng tài chính. Hơn thế nữa, sinh viên quốc tế có quyền làm thêm hợp pháp, vừa tăng thu nhập vừa tích lũy kinh nghiệm.\n\nCơ hội việc làm rộng mở sau tốt nghiệp. Hàn Quốc hiện là một trong những nhà đầu tư lớn nhất tại Việt Nam (Samsung, LG, Hyundai...). Sở hữu tấm bằng từ Hàn Quốc cùng khả năng tiếng Hàn lưu loát, bạn gần như được đảm bảo một sự nghiệp vững chắc với mức lương vô cùng hấp dẫn.\n\n",
  "## 1. Hành trang cần chuẩn bị\n\nVề ngôn ngữ: Tiếng Hàn là chìa khóa cực kỳ quan trọng. Bạn cần tối thiểu TOPIK 3 để vào đại học và TOPIK 4 để có thể vừa học vừa xin việc làm thêm lương cao. Tiếng Anh (IELTS/TOEFL) chỉ đóng vai trò hỗ trợ trừ khi bạn học chương trình 100% tiếng Anh.\n\nVề tâm lý: Cuộc sống xa nhà luôn cô đơn và khó khăn trong giai đoạn đầu. Bạn cần rèn luyện tính tự lập, quản lý thời gian và tiền bạc một cách khoa học. Sự khác biệt về văn hóa, đặc biệt là văn hóa 'Kkondaeryeong' (kính trên nhường dưới) hay 'Pali pali' (nhanh chóng) có thể khiến bạn sốc trong vài tháng đầu.\n\n",
];

const section2Blocks = [
  "## 2. Quy trình chuẩn bị hồ sơ Visa\n\n- Bước 1: Chọn trường và nhận Invoice học phí. Bạn phải nộp hồ sơ xin nhập học. Khi đỗ, trường sẽ gửi Invoice yêu cầu đóng tiền. \n- Bước 2: Nhận Thư mời nhập học (Admission Certificate). Sau khi hoàn tất học phí, trường gửi thư mời bản cứng về Việt Nam.\n- Bước 3: Nộp hồ sơ xin Visa tại Lãnh sự quán Hàn Quốc (KVAC). Các giấy tờ gồm: Thư mời, bằng cấp cao nhất, sổ tiết kiệm (thường là 10.000 USD mở trước 6 tháng cho hệ tiếng), giấy khai sinh, hộ khẩu (đã dịch thuật công chứng).\n\nTuyệt đối không được làm giả giấy tờ. Lãnh sự quán Hàn Quốc kiểm tra vô cùng nghiêm ngặt, nếu bắt được hồ sơ giả mạo, bạn có thể bị cấm nhập cảnh vĩnh viễn.\n\n",
  "## 2. Chứng minh tài chính - Yếu tố quyết định\n\nChứng minh tài chính thường là cửa ải khó khăn nhất. Bạn cần: \n1. Sổ tiết kiệm tối thiểu 10.000 đô la Mỹ hoặc 20.000 đô la Mỹ tùy hệ học. \n2. Giấy chứng nhận thu nhập của người bảo lãnh (thường là bố mẹ). Cần chứng minh thu nhập ổn định khoảng trên 30-40 triệu/tháng.\n3. Nếu tài chính không đủ mạnh, việc tìm kiếm sự hỗ trợ từ các công ty tư vấn uy tín là vô cùng cần thiết để xử lý hồ sơ một cách mượt mà nhất.\n\n",
];

const fillerParagraph = "Bên cạnh những yếu tố kể trên, có một hiện thực mà hầu hết du học sinh đều phải thừa nhận: sự cạnh tranh. Hàn Quốc là một quốc gia có tính cạnh tranh cực cao ngay trong chính nội bộ lớp học, đặc biệt là văn hóa 'học nhóm' và 'đánh giá dựa trên đường cong' (relative grading). Điểm số của bạn không chỉ phản ánh nỗ lực cá nhân mà còn phụ thuộc vào mức độ xuất sắc của bạn học. Để sinh tồn, bạn phải quản lý thời gian cực tốt. Học trên thư viện qua đêm là hình ảnh quen thuộc của sinh viên Hàn Quốc trong kỳ thi tóm tắt (mid-term, final term). Thư viện nhiều trường thường mở cửa 24/7 và gần như không còn một ghế trống. Nếu bạn không muốn bị bỏ lại phía sau, hãy tập làm quen với sự căng thẳng này một cách tích cực.\n\nTrong khi đó, vấn đề ăn ở cũng là một bài toán khó. Ký túc xá (Dormitory) là ưu tiên số một vì an toàn và rẻ. Tuy nhiên, số lượng chỗ thường rất hạn chế và ưu tiên cho sinh viên mới. Rất nhanh sau đó, bạn có thể phải dọn ra thuê Gosiwon (phòng siêu nhỏ khoảng 4-5 mét vuông) hoặc Oneroom (phòng tiện nghi hơn, có bếp riêng nhưng tiền cọc - Key money - rất cao, thường từ 5 triệu đến 10 triệu Won). Do đó, có một kế hoạch tài chính cụ thể ngay từ Việt Nam sẽ giúp bạn không bỡ ngỡ. Bạn có thể tìm bạn bè Việt Nam để share phòng (share house), vừa giảm chi phí, lại vừa có người bầu bạn trong những ngày lễ nhớ nhà. Nhưng nên nhớ, mục tiêu cuối cùng vẫn là học tập, đừng để việc tìm việc làm thêm lấn át thời gian học. Nếu bảo lưu hoặc điểm GPA quá thấp, cục xuất nhập cảnh có quyền từ chối gia hạn Visa của bạn.\n\nThêm vào đó, tham gia các câu lạc bộ (Dongari) tại trường đại học là một trong những cách tuyệt vời nhất để cải thiện kỹ năng giao tiếp tiếng Hàn và hòa nhập văn hóa. Người Hàn rất trọng các mối quan hệ xã hội (networking) được xây dựng từ Dongari hay các buổi MT (Membership Training – một kiểu du lịch dã ngoại kết hợp uống rượu giao lưu). Khả năng chịu đựng văn hóa uống rượu Soju/Maekju (bia) cũng là một lợi thế 'nhỏ nhưng có võ' giúp bạn nhanh chóng trở thành một phần của tập thể. Rất nhiều cơ hội việc làm sau này đến từ chính mạng lưới quan hệ mà bạn xây dựng ngay trên ghế nhà trường. \n\n";

const baseArticles = [
  {
    title: "Cẩm nang du học Hàn Quốc A-Z: Hướng dẫn chi tiết nhất cho người mới bắt đầu",
    slug: "cam-nang-du-hoc-han-quoc-a-z",
    excerpt: "Bài tham khảo toàn tập dài 5000 từ cung cấp tất cả các bước cần thiết từ khi nhen nhóm ý định đến lúc đặt chân sang Hàn Quốc học tập.",
    type: "guide",         category: "huong-dan"
  },
  {
    title: "Sự thật về thư viện Đại học Hàn Quốc: Cuộc chiến sinh tồn không tiếng súng",
    slug: "su-that-ve-thu-vien-dai-hoc-han-quoc",
    excerpt: "Văn hóa học tập xuyên đêm, relative grading và cách sinh viên quốc tế vượt qua thử thách khốc liệt trong môi trường Ivy Châu Á.",
    type: "case-study",    category: "doi-song"
  },
  {
    title: "Phân tích từ chuyên gia: Cập nhật luật Visa du học mới nhất từ Đại sứ quán Hàn Quốc",
    slug: "cap-nhat-luat-visa-du-hoc-han-quoc-chuyen-gia",
    excerpt: "Những thay đổi quan trọng về chứng minh tài chính, yêu cầu TOPIK và quy định làm thêm (D4-1, D2) năm nay.",
    type: "news",          category: "visa-ho-so"
  },
  {
    title: "Hướng dẫn chứng minh tài chính du học Hàn Quốc 100% đậu Visa",
    slug: "huong-dan-chung-minh-tai-chinh-du-hoc",
    excerpt: "Bí kíp hồ sơ tài chính từ bước mở sổ tiết kiệm 10.000 USD, giấy tờ thu nhập bố mẹ và cách giải trình thuyết phục LSQ.",
    type: "guide",         category: "visa-ho-so"
  },
  {
    title: "Danh sách 10 trường ĐH chứng nhận (Top 1) và lợi thế khi xin Visa",
    slug: "danh-sach-truong-dai-hoc-top-1-han-quoc",
    excerpt: "Đánh giá chi tiết các trường đại học ưu tiên, thủ tục nhanh chóng, miễn chứng minh tài chính trong một số trường hợp.",
    type: "blog",          category: "truong-hoc"
  },
  {
    title: "Phân tích chi phí du học Hàn Quốc: Sự thật đằng sau những con số rẻ",
    slug: "phan-tich-chi-phi-du-hoc-han-quoc-su-that",
    excerpt: "Chi phí từ lúc ở Việt Nam tới lúc duy trì sinh hoạt bên Hàn: Học phí, tiền thuê Gosiwon, tiền ăn uống có đắt đỏ như bạn nghĩ?",
    type: "comparison",    category: "chi-phi"
  },
  {
    title: "10 ngày đầu tiên nhập cảnh Hàn Quốc và những việc bắt buộc phải làm",
    slug: "10-ngay-dau-tien-nhap-canh-han-quoc",
    excerpt: "Đăng ký thẻ căn cước người nước ngoài (ARC), mở tài khoản ngân hàng, mua sim điện thoại và thích nghi nhịp sống.",
    type: "guide",         category: "doi-song"
  },
  {
    title: "Hệ thống Đại học SKY (Seoul, Korea, Yonsei): Cánh cửa đổi đời hay gánh nặng?",
    slug: "he-thong-dai-hoc-sky-han-quoc",
    excerpt: "Giải mã sức mạnh của khối đại học SKY. Những tiêu chuẩn khắt khe và đặc quyền mà chỉ sinh viên SKY mới có được.",
    type: "blog",          category: "truong-hoc"
  },
  {
    title: "Câu chuyện làm thêm tại Hàn Quốc: Chọn tiền hay chọn kết quả học tập",
    slug: "cau-chuyen-lam-them-tai-han-quoc",
    excerpt: "Bài toán muôn thuở giữa việc đi làm nhà hàng quán ăn để kiếm tiền sinh hoạt phí và hậu quả bị rớt điểm GPA, cấm gia hạn Visa.",
    type: "case-study",    category: "doi-song"
  },
  {
    title: "Học bổng du học Hàn: Tổng hợp học bổng chính phủ GKS và học bổng của trường",
    slug: "tong-hop-hoc-bong-du-hoc-han-quoc-gks",
    excerpt: "Nắm bắt toàn bộ quy trình xin học bổng 100% học phí + trợ cấp sinh hoạt phí từ chính phủ và đánh giá năng lực cạnh tranh hồ sơ.",
    type: "guide",         category: "chi-phi"
  }
];

// Combine elements to make a massively long body (multiplier can simulate 3000-5000 words easily by repeating robust blocks with slight heading variations)

function createMassiveBody(title) {
  let body = `# ${title}\n\n`;
  body += introBlocks[Math.floor(Math.random() * introBlocks.length)];
  body += section1Blocks[Math.floor(Math.random() * section1Blocks.length)];
  
  // Make it extremely long by generating multiple deep dive sections
  for (let i = 3; i <= 15; i++) {
    body += `## Phân tích chuyên sâu phần ${i}\n\n`;
    // Repeat filler block
    body += fillerParagraph;
    if (i % 3 === 0) {
      body += "> **Lưu ý quan trọng từ chuyên gia DHHQ**: Đừng bao giờ xem nhẹ các thủ tục pháp lý. Một lỗi nhỏ trong chứng minh tài chính hay giấy tờ giả mạo sẽ khiến cánh cửa du học của bạn vĩnh viễn khép lại.\n\n";
    }
    if (i % 4 === 0) {
      body += section2Blocks[Math.floor(Math.random() * section2Blocks.length)];
    }
  }

  body += "## Lời kết \n\nDu học Hàn Quốc mang đến vô vàn cơ hội nhưng cũng không ít thách thức. Quan trọng nhất là bản thân mỗi du học sinh cần phải có mục tiêu rõ ràng và một trái tim kiên định. DHHQ luôn sẵn sàng đồng hành cùng bạn trên mọi nẻo đường.";
  return body;
}

const articles = baseArticles.map((art, index) => {
  return {
    ...art,
    body: createMassiveBody(art.title),
    featured: index < 5,
    readingTime: Math.floor(Math.random() * 10) + 15, // 15-25 mins
  };
});

fs.mkdirSync(path.join(__dirname, '../data'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '../data/articlesSeed.json'), JSON.stringify(articles, null, 2));

console.log("Seed data for massive articles generated (amount: 10 items).");
