/**
 * Strapi bootstrap script.
 *
 * 1. Seeds the database with Vietnamese-language data on first run.
 * 2. Auto-configures public API permissions on every startup.
 */
import type { Core } from '@strapi/strapi';
import fs from 'fs';
import path from 'path';

/* ── Helper: configure public API permissions ──────────────── */
async function setupPublicPermissions(strapi: Core.Strapi) {
  // Content types that the public (frontend) can READ
  const readOnlyAPIs = [
    'article',
    'author',
    'category',
    'faq',
    'major',
    'school',
    'service',
    'tag',
    'testimonial',
  ];

  // Content types that the public can WRITE (contact forms)
  const writeOnlyAPIs = ['lead-submission'];

  // Find the "Public" role from users-permissions plugin
  const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { type: 'public' },
  });

  if (!publicRole) {
    strapi.log.warn('🔒 Public role not found, skipping permission setup.');
    return;
  }

  // Enable find + findOne for read-only APIs
  for (const api of readOnlyAPIs) {
    for (const action of ['find', 'findOne']) {
      const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
        where: {
          action: `api::${api}.${api}.${action}`,
          role: publicRole.id,
        },
      });
      if (!existing) {
        await strapi.db.query('plugin::users-permissions.permission').create({
          data: {
            action: `api::${api}.${api}.${action}`,
            role: publicRole.id,
          },
        });
      }
    }
  }

  // Enable create-only for write APIs (lead form submissions)
  for (const api of writeOnlyAPIs) {
    const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
      where: {
        action: `api::${api}.${api}.create`,
        role: publicRole.id,
      },
    });
    if (!existing) {
      await strapi.db.query('plugin::users-permissions.permission').create({
        data: {
          action: `api::${api}.${api}.create`,
          role: publicRole.id,
        },
      });
    }
  }

  strapi.log.info('🔓 Public API permissions configured successfully.');
}

/* ── Main bootstrap ────────────────────────────────────────── */
export default {
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    // Always ensure public permissions are set up
    await setupPublicPermissions(strapi);

    // Check if we already have the generated mass articles and the new graduate service
    const existingArticles = await strapi.documents('api::article.article').findMany({ limit: 12 });
    const existingGradService = await strapi.documents('api::service.service').findMany({ filters: { slug: 'du-hoc-cao-hoc' }});
    if (existingArticles.length >= 10 && existingGradService.length > 0) {
      strapi.log.info('🌱 Seed: Database already has 10+ articles and all services. Skipping seed.');
      return;
    }

    strapi.log.info('🌱 Seed: Clearing old data and starting fresh mass seed...');

    // Clear existing to avoid duplicates on re-seed
    const clearAll = async (uid: any) => {
      const entries = await strapi.documents(uid).findMany({ limit: 200 });
      for (const e of entries) {
        await strapi.documents(uid).delete({ documentId: e.documentId });
      }
    };
    await clearAll('api::article.article');
    await clearAll('api::school.school');
    await clearAll('api::author.author');
    await clearAll('api::category.category');
    await clearAll('api::tag.tag');
    await clearAll('api::major.major');
    await clearAll('api::service.service');
    await clearAll('api::testimonial.testimonial');
    await clearAll('api::faq.faq');

    // ─── AUTHORS ────────────────────────────────────────────
    const authors = await Promise.all([
      strapi.documents('api::author.author').create({
        data: {
          name: 'Nguyễn Minh Tuấn',
          slug: 'nguyen-minh-tuan',
          role: 'Trưởng phòng Tư vấn',
          bio: 'Cựu du học sinh ĐH Yonsei, TOPIK 6. Hơn 8 năm kinh nghiệm tư vấn du học Hàn Quốc, đã xử lý thành công 500+ hồ sơ visa D4-1 và D2.',
          experienceYears: 8,
          certifications: 'TOPIK 6, Chứng chỉ Tư vấn Du học Quốc tế - Bộ GD&ĐT',
        },
        status: 'published',
      }),
      strapi.documents('api::author.author').create({
        data: {
          name: 'Trần Thị Hương',
          slug: 'tran-thi-huong',
          role: 'Chuyên viên Tư vấn Visa',
          bio: 'Tốt nghiệp Thạc sĩ ĐH Quốc gia Seoul, chuyên gia xử lý hồ sơ visa khó. Tỷ lệ đậu visa 98% trong 5 năm.',
          experienceYears: 5,
          certifications: 'TOPIK 5, Thạc sĩ Giáo dục - Seoul National University',
        },
        status: 'published',
      }),
      strapi.documents('api::author.author').create({
        data: {
          name: 'Lê Văn Hùng',
          slug: 'le-van-hung',
          role: 'Chuyên viên Tư vấn Trường học',
          bio: 'Cựu sinh viên ĐH Hankuk, am hiểu sâu hệ thống giáo dục Hàn Quốc. Chuyên tư vấn chọn trường và ngành học phù hợp theo GPA và ngân sách.',
          experienceYears: 6,
          certifications: 'TOPIK 6, Cử nhân Ngôn ngữ Hàn - Hankuk University of Foreign Studies',
        },
        status: 'published',
      }),
    ]);

    // ─── CATEGORIES ─────────────────────────────────────────
    const categories = await Promise.all([
      strapi.documents('api::category.category').create({ data: { name: 'Hướng dẫn', slug: 'huong-dan' } }),
      strapi.documents('api::category.category').create({ data: { name: 'Visa & Hồ sơ', slug: 'visa-ho-so' } }),
      strapi.documents('api::category.category').create({ data: { name: 'Chi phí', slug: 'chi-phi' } }),
      strapi.documents('api::category.category').create({ data: { name: 'Trường học', slug: 'truong-hoc' } }),
      strapi.documents('api::category.category').create({ data: { name: 'Đời sống', slug: 'doi-song' } }),
    ]);

    // ─── TAGS ───────────────────────────────────────────────
    const tags = await Promise.all([
      strapi.documents('api::tag.tag').create({ data: { name: 'D4-1', slug: 'd4-1' } }),
      strapi.documents('api::tag.tag').create({ data: { name: 'Đại học', slug: 'dai-hoc' } }),
      strapi.documents('api::tag.tag').create({ data: { name: 'Học bổng', slug: 'hoc-bong' } }),
      strapi.documents('api::tag.tag').create({ data: { name: 'Seoul', slug: 'seoul' } }),
      strapi.documents('api::tag.tag').create({ data: { name: 'Busan', slug: 'busan' } }),
      strapi.documents('api::tag.tag').create({ data: { name: 'TOPIK', slug: 'topik' } }),
    ]);

    // ─── MAJORS ─────────────────────────────────────────────
    const majors = await Promise.all([
      strapi.documents('api::major.major').create({
        data: {
          name: 'Quản trị Kinh doanh',
          slug: 'quan-tri-kinh-doanh',
          description: 'Ngành học phổ biến nhất tại Hàn Quốc cho du học sinh quốc tế. Chương trình đào tạo kết hợp lý thuyết quản trị với thực hành tại các tập đoàn Samsung, LG, Hyundai.',
          category: 'business',
          averageTuition: 4500,
          careerProspects: 'Quản lý doanh nghiệp, Marketing quốc tế, Tư vấn chiến lược, Khởi nghiệp.',
        },
        status: 'published',
      }),
      strapi.documents('api::major.major').create({
        data: {
          name: 'Công nghệ Thông tin',
          slug: 'cong-nghe-thong-tin',
          description: 'Hàn Quốc là trung tâm công nghệ hàng đầu châu Á. Ngành CNTT tại các trường ĐH Hàn Quốc có chương trình tiên tiến về AI, Big Data, và phát triển phần mềm.',
          category: 'engineering',
          averageTuition: 5000,
          careerProspects: 'Kỹ sư phần mềm tại Samsung, LG, Naver, Kakao. Lương khởi điểm 40-60 triệu won/năm.',
        },
        status: 'published',
      }),
      strapi.documents('api::major.major').create({
        data: {
          name: 'Ngôn ngữ Hàn Quốc',
          slug: 'ngon-ngu-han-quoc',
          description: 'Chương trình đào tạo chuyên sâu về ngôn ngữ và văn hóa Hàn Quốc, phù hợp cho sinh viên muốn trở thành biên phiên dịch chuyên nghiệp.',
          category: 'language',
          averageTuition: 3500,
          careerProspects: 'Biên phiên dịch, Giáo viên tiếng Hàn, Nhân viên đối ngoại tại các công ty Hàn Quốc tại Việt Nam.',
        },
        status: 'published',
      }),
      strapi.documents('api::major.major').create({
        data: {
          name: 'Thiết kế Đồ họa',
          slug: 'thiet-ke-do-hoa',
          description: 'Hàn Quốc nổi tiếng với ngành công nghiệp sáng tạo (K-pop, Webtoon, Game). Chương trình thiết kế đồ họa kết hợp nghệ thuật truyền thống và công nghệ số.',
          category: 'arts',
          averageTuition: 5500,
          careerProspects: 'Designer tại các agency sáng tạo, Studio game, Công ty giải trí Hàn Quốc.',
        },
        status: 'published',
      }),
    ]);

    // ─── SCHOOLS ────────────────────────────────────────────
    await Promise.all([
      strapi.documents('api::school.school').create({
        data: {
          name: 'Đại học Quốc gia Seoul',
          nameKorean: '서울대학교',
          slug: 'dai-hoc-quoc-gia-seoul',
          type: 'public',
          tier: 'sky',
          city: 'Seoul',
          province: 'Seoul',
          description: 'Đại học số 1 Hàn Quốc, thuộc nhóm SKY danh tiếng. Trường có hơn 16 khoa với chất lượng đào tạo đẳng cấp thế giới. Yêu cầu GPA và TOPIK cao nhưng có nhiều chương trình học bổng toàn phần.',
          tuitionFeeMin: 3000,
          tuitionFeeMax: 6000,
          topikRequirement: 5,
          gpaRequirement: 8.0,
          scholarshipAvailable: true,
          scholarshipDetails: 'Học bổng chính phủ KGSP (toàn phần), Học bổng SNU Merit (30-100% học phí), Học bổng Gwanjeong (toàn phần bao gồm sinh hoạt phí).',
          websiteUrl: 'https://www.snu.ac.kr',
          featured: true,
          seo: { metaTitle: 'Đại học Quốc gia Seoul (SNU) - Du học Hàn Quốc', metaDescription: 'Thông tin chi tiết về Đại học Quốc gia Seoul: học phí, yêu cầu đầu vào, học bổng, ngành học hot cho du học sinh Việt Nam.' },
        },
        status: 'published',
      }),
      strapi.documents('api::school.school').create({
        data: {
          name: 'Đại học Yonsei',
          nameKorean: '연세대학교',
          slug: 'dai-hoc-yonsei',
          type: 'private',
          tier: 'sky',
          city: 'Seoul',
          province: 'Seoul',
          description: 'Top 3 Hàn Quốc, thuộc nhóm SKY. Nổi tiếng với chương trình Underwood International College giảng dạy hoàn toàn bằng tiếng Anh, rất phù hợp cho du học sinh quốc tế chưa có TOPIK cao.',
          tuitionFeeMin: 4000,
          tuitionFeeMax: 7000,
          topikRequirement: 4,
          gpaRequirement: 7.5,
          scholarshipAvailable: true,
          scholarshipDetails: 'Học bổng Global Leader (50-100% học phí), Yonsei University Scholarship (30-50% học phí cho sinh viên có GPA tốt).',
          websiteUrl: 'https://www.yonsei.ac.kr',
          featured: true,
          seo: { metaTitle: 'Đại học Yonsei - Thông tin tuyển sinh du học sinh Việt Nam', metaDescription: 'Đại học Yonsei: học phí, điều kiện đầu vào, chương trình tiếng Anh, học bổng cho du học sinh.' },
        },
        status: 'published',
      }),
      strapi.documents('api::school.school').create({
        data: {
          name: 'Đại học Korea',
          nameKorean: '고려대학교',
          slug: 'dai-hoc-korea',
          type: 'private',
          tier: 'sky',
          city: 'Seoul',
          province: 'Seoul',
          description: 'Top 3 Hàn Quốc, hoàn thành bộ 3 SKY. Trường mạnh về Luật, Kinh tế và Kỹ thuật. Khuôn viên nổi tiếng đẹp và có đời sống sinh viên sôi động.',
          tuitionFeeMin: 4000,
          tuitionFeeMax: 7000,
          topikRequirement: 4,
          gpaRequirement: 7.5,
          scholarshipAvailable: true,
          scholarshipDetails: 'KU Global Scholarship (50-100% học phí), KGSP qua Korea University.',
          websiteUrl: 'https://www.korea.ac.kr',
          featured: true,
          seo: { metaTitle: 'Đại học Korea (KU) - Du học Hàn Quốc', metaDescription: 'Đại học Korea: top SKY, học phí, TOPIK, học bổng, ngành mạnh cho du học sinh Việt.' },
        },
        status: 'published',
      }),
      strapi.documents('api::school.school').create({
        data: {
          name: 'Đại học Kyung Hee',
          nameKorean: '경희대학교',
          slug: 'dai-hoc-kyung-hee',
          type: 'private',
          tier: 'top10',
          city: 'Seoul',
          province: 'Seoul',
          description: 'Top 10 Hàn Quốc, nổi tiếng với khuôn viên đẹp nhất xứ kim chi. Trường mạnh về Y học cổ truyền, Du lịch Khách sạn, và Quan hệ Quốc tế. Rất được du học sinh Việt Nam ưa chuộng do yêu cầu đầu vào vừa phải.',
          tuitionFeeMin: 3500,
          tuitionFeeMax: 6000,
          topikRequirement: 3,
          gpaRequirement: 6.5,
          scholarshipAvailable: true,
          scholarshipDetails: 'KHU International Scholarship (30-100% học phí tùy GPA và TOPIK).',
          websiteUrl: 'https://www.khu.ac.kr',
          featured: true,
          seo: { metaTitle: 'Đại học Kyung Hee - Top 10 Hàn Quốc cho du học sinh', metaDescription: 'Đại học Kyung Hee: khuôn viên đẹp nhất Hàn Quốc, học phí, học bổng, ngành hot.' },
        },
        status: 'published',
      }),
      strapi.documents('api::school.school').create({
        data: {
          name: 'Đại học Quốc gia Busan',
          nameKorean: '부산대학교',
          slug: 'dai-hoc-quoc-gia-busan',
          type: 'public',
          tier: 'top10',
          city: 'Busan',
          province: 'Busan',
          description: 'Đại học công lập hàng đầu miền Nam Hàn Quốc. Học phí thấp hơn nhiều so với các trường tại Seoul nhưng chất lượng đào tạo tương đương. Chi phí sinh hoạt tại Busan cũng rẻ hơn 30% so với Seoul.',
          tuitionFeeMin: 2000,
          tuitionFeeMax: 4000,
          topikRequirement: 3,
          gpaRequirement: 6.0,
          scholarshipAvailable: true,
          scholarshipDetails: 'PNU International Scholarship (50-70% học phí), Học bổng KGSP.',
          websiteUrl: 'https://www.pusan.ac.kr',
          featured: true,
          seo: { metaTitle: 'Đại học Quốc gia Busan (PNU) - Lựa chọn tiết kiệm', metaDescription: 'ĐH Quốc gia Busan: công lập, học phí rẻ, chi phí sinh hoạt thấp, chất lượng cao.' },
        },
        status: 'published',
      }),
      strapi.documents('api::school.school').create({
        data: {
          name: 'Học viện Ngôn ngữ Ganada',
          nameKorean: '가나다한국어학원',
          slug: 'hoc-vien-ngon-ngu-ganada',
          type: 'private',
          tier: 'language-institute',
          city: 'Seoul',
          province: 'Seoul',
          description: 'Một trong những học viện tiếng Hàn lâu đời và uy tín nhất tại Seoul. Chương trình D4-1 (visa du học tiếng) với lớp nhỏ 8-12 người, giáo viên bản ngữ có kinh nghiệm. Phù hợp cho người mới bắt đầu.',
          tuitionFeeMin: 1500,
          tuitionFeeMax: 2500,
          topikRequirement: 0,
          scholarshipAvailable: false,
          websiteUrl: 'https://www.ganadakorean.com',
          featured: true,
          seo: { metaTitle: 'Học viện Ngôn ngữ Ganada - Du học tiếng Hàn D4-1', metaDescription: 'Học viện Ganada: chương trình D4-1 uy tín, lớp nhỏ, giáo viên bản ngữ tại Seoul.' },
        },
        status: 'published',
      }),
    ]);

    // ─── SERVICES ───────────────────────────────────────────
    await Promise.all([
      strapi.documents('api::service.service').create({
        data: {
          title: 'Du học tiếng Hàn (D4-1)',
          slug: 'du-hoc-tieng-han-d4-1',
          shortDescription: 'Chương trình học tiếng tại các học viện ngôn ngữ uy tín, chuẩn bị nền tảng cho du học bậc cao hơn.',
          body: '<h2>Du học tiếng Hàn — Visa D4-1</h2><p>Chương trình visa D4-1 dành cho học sinh muốn học tiếng Hàn tại Hàn Quốc từ 6 tháng đến 2 năm. Đây là bước đệm quan trọng trước khi chuyển lên bậc đại học.</p><h3>Ai nên đăng ký?</h3><ul><li>Học sinh tốt nghiệp THPT muốn học tiếng trước khi vào đại học</li><li>Sinh viên đã tốt nghiệp muốn nâng TOPIK</li><li>Người đi làm muốn chuyển hướng sang Hàn Quốc</li></ul><h3>Quy trình đăng ký</h3><ol><li>Tư vấn chọn trường phù hợp</li><li>Chuẩn bị hồ sơ (sổ hộ khẩu, bằng tốt nghiệp, chứng minh tài chính)</li><li>Nộp hồ sơ và chờ thư nhập học</li><li>Xin visa tại ĐSQ/LSQ Hàn Quốc</li><li>Bay sang Hàn Quốc và nhập học</li></ol>',
          icon: '🎓',
          order: 1,
          seo: { metaTitle: 'Du học tiếng Hàn D4-1 - Chương trình và Chi phí 2024', metaDescription: 'Tìm hiểu chương trình du học tiếng Hàn visa D4-1: điều kiện, chi phí, quy trình, và danh sách trường uy tín.' },
        },
        status: 'published',
      }),
      strapi.documents('api::service.service').create({
        data: {
          title: 'Du học Đại học & Cao học',
          slug: 'du-hoc-dai-hoc',
          shortDescription: 'Tư vấn chọn trường, ngành học phù hợp với năng lực và định hướng nghề nghiệp.',
          body: '<h2>Du học Đại học và Cao học tại Hàn Quốc</h2><p>Hàn Quốc có hệ thống giáo dục đại học đẳng cấp, với nhiều trường trong top 100 thế giới. Chi phí thấp hơn Mỹ, Úc nhưng chất lượng tương đương.</p><h3>Ưu điểm</h3><ul><li>Học phí trung bình 3.000-7.000 USD/năm</li><li>Nhiều chương trình giảng dạy bằng tiếng Anh</li><li>Cơ hội học bổng 50-100%</li><li>Được phép làm thêm hợp pháp</li></ul>',
          icon: '🏛️',
          order: 2,
          seo: { metaTitle: 'Du học Đại học Hàn Quốc - Tư vấn chọn trường & Ngành', metaDescription: 'Tư vấn du học đại học, cao học Hàn Quốc: chọn trường phù hợp, điều kiện đầu vào, học bổng.' },
        },
        status: 'published',
      }),
      strapi.documents('api::service.service').create({
        data: {
          title: 'Hỗ trợ Visa & Hồ sơ',
          slug: 'ho-tro-visa',
          shortDescription: 'Chuẩn bị hồ sơ visa chặt chẽ, tối ưu tỷ lệ đậu ngay từ lần nộp đầu tiên.',
          body: '<h2>Dịch vụ Hỗ trợ Visa Du học Hàn Quốc</h2><p>Tỷ lệ đậu visa của trung tâm đạt 98% nhờ quy trình chuẩn bị hồ sơ chặt chẽ, được kiểm duyệt bởi chuyên gia có nhiều năm kinh nghiệm.</p><h3>Chúng tôi hỗ trợ</h3><ul><li>Kiểm tra và tư vấn tình trạng hồ sơ</li><li>Hướng dẫn chuẩn bị Chứng minh tài chính</li><li>Dịch thuật và công chứng giấy tờ</li><li>Đặt lịch và hướng dẫn phỏng vấn ĐSQ</li></ul>',
          icon: '📋',
          order: 3,
          seo: { metaTitle: 'Hỗ trợ Visa Du học Hàn Quốc - Tỷ lệ đậu 98%', metaDescription: 'Dịch vụ hỗ trợ visa du học Hàn Quốc: chuẩn bị hồ sơ, chứng minh tài chính, phỏng vấn ĐSQ.' },
        },
        status: 'published',
      }),
      strapi.documents('api::service.service').create({
        data: {
          title: 'Chứng minh tài chính',
          slug: 'chung-minh-tai-chinh',
          shortDescription: 'Tư vấn phương án chứng minh tài chính phù hợp với hoàn cảnh gia đình.',
          body: '<h2>Tư vấn Chứng minh Tài chính Du học Hàn Quốc</h2><p>Chứng minh tài chính là yếu tố quan trọng nhất quyết định visa đậu hay rớt. Mỗi trường hợp cần phương án khác nhau tùy thuộc vào nghề nghiệp và thu nhập của cha mẹ.</p><h3>Các trường hợp phổ biến</h3><ul><li>Bố mẹ là công chức / nhân viên công ty</li><li>Bố mẹ kinh doanh tự do</li><li>Bố mẹ làm nông nghiệp</li><li>Bố mẹ đã nghỉ hưu</li></ul><p>Chúng tôi đã xử lý thành công hàng trăm trường hợp khó, bao gồm cả trường hợp bị từ chối visa lần 1 do chứng minh tài chính không đạt.</p>',
          icon: '💰',
          order: 4,
          seo: { metaTitle: 'Chứng minh Tài chính Du học Hàn Quốc - Hướng dẫn chi tiết', metaDescription: 'Hướng dẫn chứng minh tài chính du học Hàn Quốc: số tiền cần có, sổ tiết kiệm, các trường hợp đặc biệt.' },
        },
        status: 'published',
      }),
      strapi.documents('api::service.service').create({
        data: {
          title: 'Du học Cao học',
          slug: 'du-hoc-cao-hoc',
          shortDescription: 'Chương trình du học Thạc sĩ và Tiến sĩ với nhiều cơ hội học bổng và nghiên cứu chuyên sâu.',
          body: '<h2>Du học Cao học tại Hàn Quốc</h2><p>Hàn Quốc thu hút lượng lớn nghiên cứu sinh quốc tế nhờ cơ sở vật chất tiên tiến, giáo sư hàng đầu và học phí vô cùng ưu đãi (thường được trao học bổng 50-100% nhờ các dự án nghiên cứu - lab).</p><h3>Điều kiện ứng tuyển</h3><ul><li>Tốt nghiệp Đại học (đối với hệ Thạc sĩ) hoặc Thạc sĩ (đối với hệ Tiến sĩ)</li><li>TOPIK 4-5 hoặc IELTS 6.0+ (tùy khoa và ngành học)</li><li>Kế hoạch nghiên cứu (Study Plan) ấn tượng</li></ul><p>Chúng tôi đồng hành cùng bạn trong việc liên hệ Giáo sư, hướng dẫn viết proposal nghiên cứu và hoàn thiện hồ sơ học bổng để đạt kết quả tốt nhất.</p>',
          icon: '🔬',
          order: 5,
          seo: { metaTitle: 'Du học Cao học Hàn Quốc - Tư vấn Thạc sĩ, Tiến sĩ', metaDescription: 'Chương trình du học cao học Hàn Quốc (Thạc sĩ, Tiến sĩ). Quá trình chọn trường, liên hệ giáo sư và xin học bổng toàn phần.' },
        },
        status: 'published',
      }),
    ]);

    // ─── ARTICLES ───────────────────────────────────────────
    const articlesSeedPath = path.join(process.cwd(), 'data', 'articlesSeed.json');
    let articles = [];
    if (fs.existsSync(articlesSeedPath)) {
      const articlesData = JSON.parse(fs.readFileSync(articlesSeedPath, 'utf8'));
      articles = await Promise.all(
        articlesData.map((art: any, index: number) => {
          let authorIndex = index % authors.length;
          let catIndex = categories.findIndex((c: any) => c.slug === art.category);
          let tagIndices = [index % tags.length, (index + 1) % tags.length];
          
          return strapi.documents('api::article.article').create({
            data: {
              ...art,
              author: authors[authorIndex].documentId,
              categories: { connect: [categories[catIndex !== -1 ? catIndex : 0].documentId] },
              tags: { connect: tagIndices.map((i) => tags[i].documentId) },
            },
            status: 'published',
          });
        })
      );
    }

    // ─── TESTIMONIALS ───────────────────────────────────────
    await Promise.all([
      strapi.documents('api::testimonial.testimonial').create({
        data: {
          studentName: 'Phạm Thị Mai Anh',
          slug: 'pham-thi-mai-anh',
          visaType: 'D4-1',
          schoolName: 'Học viện Ngôn ngữ Ganada',
          yearEnrolled: 2024,
          story: 'Ban đầu mình rất lo lắng vì bố mẹ kinh doanh tự do, chứng minh tài chính khá phức tạp. Nhưng sau khi được anh Tuấn tư vấn và hướng dẫn chi tiết, hồ sơ của mình được chuẩn bị rất chặt chẽ. Kết quả là đậu visa ngay lần nộp đầu tiên!',
          quote: 'Mình đậu visa ngay lần đầu nhờ được tư vấn kỹ lưỡng. Giờ mình đã ở Seoul 6 tháng và đạt TOPIK 3 rồi!',
          featured: true,
        },
        status: 'published',
      }),
      strapi.documents('api::testimonial.testimonial').create({
        data: {
          studentName: 'Nguyễn Đức Anh',
          slug: 'nguyen-duc-anh',
          visaType: 'D2',
          schoolName: 'Đại học Kyung Hee',
          yearEnrolled: 2023,
          story: 'Mình có GPA 7.2 và TOPIK 4, ban đầu tưởng không đủ để vào trường top 10. Nhưng chị Hương đã giúp mình viết statement of purpose thật tốt và nộp portfolio bổ sung. Cuối cùng mình nhận được học bổng 50% từ Kyung Hee!',
          quote: 'Từ GPA 7.2, mình được nhận vào top 10 với học bổng 50%. Không thể tin nổi!',
          featured: true,
        },
        status: 'published',
      }),
      strapi.documents('api::testimonial.testimonial').create({
        data: {
          studentName: 'Lê Hoàng Nam',
          slug: 'le-hoang-nam',
          visaType: 'D4-1',
          schoolName: 'Trường ĐH Sogang - Viện Ngôn ngữ',
          yearEnrolled: 2024,
          story: 'Mình bị rớt visa lần 1 ở một trung tâm khác vì hồ sơ bị thiếu giấy tờ. Sau đó chuyển sang nhờ trung tâm này hỗ trợ, được kiểm tra lại toàn bộ hồ sơ, bổ sung chứng minh tài chính đúng cách. Lần 2 đậu ngay!',
          quote: 'Rớt visa lần 1 tưởng hết hy vọng, nhưng lần 2 đậu ngay nhờ được hỗ trợ đúng cách.',
          featured: true,
        },
        status: 'published',
      }),
    ]);

    // ─── FAQs ───────────────────────────────────────────────
    await Promise.all([
      strapi.documents('api::faq.faq').create({
        data: { question: 'Chi phí du học Hàn Quốc trung bình bao nhiêu 1 năm?', answer: 'Chi phí trung bình từ 150-200 triệu VNĐ/năm tại Seoul (bao gồm học phí, ký túc xá, sinh hoạt phí). Tại các thành phố nhỏ hơn như Busan, Daegu, chi phí thấp hơn khoảng 20-30%, tức khoảng 120-160 triệu VNĐ/năm.', category: 'chi-phi', order: 1 },
      }),
      strapi.documents('api::faq.faq').create({
        data: { question: 'Cần TOPIK bao nhiêu để du học đại học Hàn Quốc?', answer: 'Hầu hết trường yêu cầu TOPIK 3-4 cho chương trình giảng dạy bằng tiếng Hàn. Một số trường có chương trình tiếng Anh (như Underwood College tại Yonsei) không yêu cầu TOPIK nhưng cần IELTS 6.5+. Đối với chương trình D4-1 (học tiếng), không yêu cầu TOPIK.', category: 'yeu-cau', order: 2 },
      }),
      strapi.documents('api::faq.faq').create({
        data: { question: 'Thời gian xử lý visa du học Hàn Quốc mất bao lâu?', answer: 'Thông thường 2-4 tuần kể từ khi nộp đầy đủ hồ sơ tại ĐSQ/LSQ Hàn Quốc. Tuy nhiên, vào mùa cao điểm (tháng 2-3 và tháng 8-9), thời gian có thể kéo dài 4-6 tuần. Nên nộp hồ sơ trước ít nhất 2 tháng trước ngày nhập học.', category: 'visa', order: 3 },
      }),
      strapi.documents('api::faq.faq').create({
        data: { question: 'Du học sinh Hàn Quốc có được làm thêm không?', answer: 'Có. Du học sinh có visa D4-1 hoặc D2 được phép làm thêm tối đa 20 giờ/tuần trong kỳ học và toàn thời gian trong kỳ nghỉ. Tuy nhiên, cần đạt TOPIK 4 trở lên và phải xin giấy phép làm thêm tại Cục Xuất nhập cảnh. Lương trung bình 9.860 won/giờ (mức lương tối thiểu 2024).', category: 'doi-song', order: 4 },
      }),
      strapi.documents('api::faq.faq').create({
        data: { question: 'Chứng minh tài chính du học Hàn Quốc cần bao nhiêu tiền?', answer: 'Thông thường yêu cầu sổ tiết kiệm 10.000-20.000 USD đóng băng ít nhất 3-6 tháng tùy trường. Ngoài ra cần giấy tờ chứng minh thu nhập ổn định của bố mẹ: hợp đồng lao động, sổ bảo hiểm xã hội, giấy phép kinh doanh, hoặc xác nhận hộ nông nghiệp.', category: 'tai-chinh', order: 5 },
      }),
      strapi.documents('api::faq.faq').create({
        data: { question: 'Có thể chuyển từ visa D4-1 sang visa D2 (đại học) không?', answer: 'Có. Sau khi hoàn thành chương trình tiếng Hàn và đạt TOPIK 3-4 trở lên, bạn có thể nộp hồ sơ vào đại học và chuyển đổi visa từ D4-1 sang D2 ngay tại Hàn Quốc mà không cần về Việt Nam. Đây là lộ trình phổ biến và được khuyến khích.', category: 'visa', order: 6 },
      }),
    ]);

    strapi.log.info('🌱 Seed: Database seeded successfully! Created: 3 authors, 5 categories, 6 tags, 4 majors, 6 schools, 4 services, 3 articles, 3 testimonials, 6 FAQs.');
  },
};
