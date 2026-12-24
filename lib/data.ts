import type { Branch, BranchId, L, Room, VideoKey } from './types.ts';

export const LOCAL_GUIDE_URL = 'https://spicehomevn.netlify.app/local-guide';
export const POLICY_URL = 'https://bit.ly/SPICEHOME-POLICY';
export const POLICY_IMAGE = '/images/noi-quy.jpg';

/** Full house policy (from the owner's "Nội quy Homestay" sheet), for the assistant. */
export const POLICY_PROMPT = `• Xuất trình hộ chiếu (kèm visa hợp lệ) hoặc CCCD để làm thủ tục nhận phòng và đăng ký lưu trú theo quy định.
• Ra vào cổng chính phải đóng và khóa cổng kỹ. Mất mát do không khóa cổng homestay không chịu trách nhiệm; vi phạm lần thứ 2 có thể phải trả phòng ngay.
• Không mang súng đạn, chất cháy nổ, chất độc hại, chất gây nghiện, vật nuôi hoặc thực phẩm có mùi tanh hôi vào phòng. Không sạc xe điện tại homestay.
• Không sử dụng ma túy, không đánh bạc và các tệ nạn xã hội khác.
• Không trình chiếu nội dung đồi trụy, khiêu dâm hoặc tuyên truyền phản động.
• Không thay đổi, di chuyển đồ đạc trong phòng hoặc giữa các phòng. Đồ bị mất/hỏng do khách gây ra phải bồi thường 100% giá trị; trường hợp khác tính theo thiệt hại và chi phí thực tế.
• Không đưa thêm người vào phòng khi chưa đăng ký trước với chủ nhà — phạt có thể đến 1.000.000đ/người. Trẻ em từ 6 tuổi tính là 1 khách.
• Không gây ồn từ 22:00 đến 6:00. Vi phạm nhiều lần, ảnh hưởng hàng xóm có thể phải trả phòng.
• Không hút thuốc trong phòng — phạt từ 1.000.000đ.
• Trả phòng muộn tính phụ phí; cần trả muộn thì liên hệ host trước để được hỗ trợ (tùy phòng trống).
• Trước khi trả phòng: báo trước 15 phút, thanh toán hết hóa đơn, trả chìa khóa. Mất/hỏng thẻ ra vào cổng hoặc chìa khóa: 200.000đ/thẻ (chìa).
• Bỏ rác đúng nơi quy định, rửa chén bát sau khi dùng. Phụ phí dọn rác/rửa chén dơ từ 200.000đ tùy mức độ.
• Giữ vệ sinh phòng và khu vực chung; ra khỏi phòng nhớ tắt thiết bị điện và điều hòa.`;

export const CHECKIN_TIME = '14:00';
export const CHECKOUT_TIME = '11:00';

export const VIDEOS: Record<VideoKey, { driveId: string; title: L }> = {
  'cs1-checkin': {
    driveId: '1_ltHC3fyG2u5IXnRFOk1pFmLG-rTenJ-',
    title: {
      vi: 'Hướng dẫn tự nhận phòng 24/24',
      en: 'Self check-in guide (24/7)',
      zh: '24小时自助入住指南',
      ja: '24時間セルフチェックイン案内',
      ko: '24시간 셀프 체크인 안내',
    },
  },
  'cs2-checkin': {
    driveId: '1tZzD38teFLi3Y5pVpkdtPOVGMj2az18W',
    title: {
      vi: 'Hướng dẫn tự nhận phòng 24/24',
      en: 'Self check-in guide (24/7)',
      zh: '24小时自助入住指南',
      ja: '24時間セルフチェックイン案内',
      ko: '24시간 셀프 체크인 안내',
    },
  },
  aircon: {
    driveId: '1y7KbSl4vcxYgW9xTH7dI998miPkI01de',
    title: {
      vi: 'Hướng dẫn mở máy lạnh',
      en: 'How to turn on the air conditioner',
      zh: '空调使用指南',
      ja: 'エアコンの使い方',
      ko: '에어컨 사용 방법',
    },
  },
  'hot-water': {
    driveId: '1G9CLoy1CRDlfwvBH-1t_xR1CFFB5bi_U',
    title: {
      vi: 'Hướng dẫn dùng nước nóng',
      en: 'How to use the hot water',
      zh: '热水使用方法',
      ja: 'お湯の使い方',
      ko: '온수 사용 방법',
    },
  },
};

/** Home banner: the cover photo of the guest's room, or the house before a room is chosen. */
export const bannerFor = (room: Room | null) => (room ? `/images/rooms/${room.no}.jpg` : '/images/house.jpg');

/** Rooms with the Daikin air conditioner shown in the 'aircon' video. */
const DAIKIN_ROOMS = ['101', '102', '201'];
export const hasAirconVideo = (room: Room | null) => !!room && DAIKIN_ROOMS.includes(room.no);

export const driveEmbed = (key: VideoKey) => `https://drive.google.com/file/d/${VIDEOS[key].driveId}/preview`;
export const driveView = (key: VideoKey) => `https://drive.google.com/file/d/${VIDEOS[key].driveId}/view`;

export interface Contact {
  name: string;
  role: L;
  phoneDisplay: string;
  tel: string;
  zalo: string;
  whatsapp?: string;
}

export const CONTACTS: Contact[] = [
  {
    name: 'Hải (Hailey)',
    role: { vi: 'Chủ nhà', en: 'Host', zh: '房东', ja: 'ホスト', ko: '호스트' },
    phoneDisplay: '+84 904 955 479',
    tel: '+84904955479',
    zalo: 'https://zalo.me/84904955479',
    whatsapp: 'https://wa.me/84904955479',
  },
  {
    name: 'Thanh',
    role: { vi: 'Hỗ trợ', en: 'Support', zh: '协助', ja: 'サポート', ko: '지원' },
    phoneDisplay: '0979 80 4343',
    tel: '+84979804343',
    zalo: 'https://zalo.me/84979804343',
  },
];

export const RULES: L[] = [
  { vi: 'Không hút thuốc trong phòng (có khu hút thuốc ngoài trời)', en: 'No smoking in rooms (outdoor smoking area available)', zh: '房间内禁止吸烟（设有室外吸烟区）', ja: '室内禁煙（屋外に喫煙スペースあり）', ko: '객실 내 금연 (야외 흡연 구역 있음)' },
  { vi: 'Không mang thú cưng', en: 'No pets', zh: '禁止携带宠物', ja: 'ペット不可', ko: '반려동물 동반 불가' },
  { vi: 'Giữ yên tĩnh sau 22:00', en: 'Quiet hours after 22:00', zh: '22:00后请保持安静', ja: '22:00以降はお静かに', ko: '22:00 이후 정숙' },
  { vi: 'Không tổ chức tiệc, tụ tập đông người', en: 'No parties or large gatherings', zh: '禁止聚会或多人聚集', ja: 'パーティー・大人数の集まりは禁止', ko: '파티 및 단체 모임 금지' },
  { vi: 'Khách ngoài không ở lại qua đêm', en: 'No overnight visitors', zh: '访客不得留宿', ja: '外部の方の宿泊は不可', ko: '외부인 숙박 불가' },
  { vi: 'Tắt điều hòa và đèn khi ra ngoài', en: 'Turn off the AC and lights when you go out', zh: '外出时请关闭空调和灯', ja: '外出時はエアコンと照明をオフに', ko: '외출 시 에어컨과 조명을 꺼 주세요' },
  { vi: 'Không mang đồ ăn mùi nặng (sầu riêng) vào phòng', en: 'No strong-smelling food (e.g. durian) in rooms', zh: '请勿将气味浓烈的食物（如榴莲）带入房间', ja: '匂いの強い食べ物（ドリアン等）の持ち込み禁止', ko: '냄새가 강한 음식(두리안 등) 반입 금지' },
  { vi: 'Gửi ảnh CCCD (khách Việt) hoặc hộ chiếu + tem nhập cảnh (khách nước ngoài)', en: 'Send a photo of your ID (Vietnamese guests) or passport + entry stamp (international guests)', zh: '请提供身份证（越南客人）或护照及入境章（外国客人）照片', ja: '身分証（ベトナム国籍）またはパスポート＋入国スタンプの写真をお送りください', ko: '신분증(베트남인) 또는 여권과 입국 도장 사진을 보내 주세요' },
];

const QUEEN: L = { vi: 'Giường Queen 1m6', en: 'Queen bed 160 cm', zh: '大床 160cm', ja: 'クイーンベッド 160cm', ko: '퀸 침대 160cm' };
const KING: L = { vi: 'Giường King 1m8', en: 'King bed 180 cm', zh: '特大床 180cm', ja: 'キングベッド 180cm', ko: '킹 침대 180cm' };
const DOUBLE: L = { vi: 'Giường đôi 1m4', en: 'Double bed 140 cm', zh: '双人床 140cm', ja: 'ダブルベッド 140cm', ko: '더블 침대 140cm' };

const room = (no: string, bed: L, wifiName: string, wifiPass: string): Room => ({ no, bed, wifiName, wifiPass });

/** Shared neighbourhood facts for the assistant (both branches are on the same street). */
export const AREA_PROMPT = `Khu vực: quận Phú Nhuận — gần chợ, quán ăn, cà phê địa phương. Cách sân bay Tân Sơn Nhất ~15 phút, cách trung tâm Quận 1 ~10–15 phút.
Cẩm nang ăn chơi đầy đủ (gửi link này khi khách hỏi chỗ ăn uống/đi chơi): ${LOCAL_GUIDE_URL}

Ăn uống (ngay gần nhà):
• Hủ Tiếu Mì Hoành Tâm Ký — 51 Trần Hữu Trang (8:00–20:00) https://g.co/kgs/aVHMiUa
• Hủ Tiếu Thả Dì Ba (thả đồ ăn bằng dây từ tầng trên — rất độc đáo, hết sớm!) — 76A Trần Hữu Trang (6:00–18:00) https://g.co/kgs/gJWxHMw
• Bún Bò Trang — 84/5 Trần Hữu Trang (6:00–12:00) https://g.co/kgs/WbVjP5V
• Phở Tân Hiệp — 122 Lê Văn Sỹ (6:00–23:00) https://g.co/kgs/6N6uc2o
• Cơm Tấm Phương — 26 Hồ Biểu Chánh (6:00–10:00) https://g.co/kgs/dzxmcah
• Bánh Căn Bà Hai — 64 Trương Quốc Dung (8:00–20:00) https://g.co/kgs/Sk4CFia

Quán chay gần nhà (đi bộ):
• Quán Chay 120 https://maps.app.goo.gl/mfAinvTnbwE4dutB8
• Hoa Uu Dam https://maps.app.goo.gl/16p66tAHAyZz9FyK9
• Sanite Restaurant https://maps.app.goo.gl/sHfuu3zZZ6wYnwzp6
• Bep Chay De Thinh https://maps.app.goo.gl/vid5v6V478wtWQQK6
• Tami Vegetarian Restaurant https://maps.app.goo.gl/StZosQqtJWjKPWVJ6

Mua sắm & siêu thị:
• Bách Hóa Xanh — 123 Trần Hữu Trang (6:00–21:00) — giá niêm yết, nhận thẻ
• WinMart — 137 Trần Hữu Trang (8:00–21:00)
• Circle K — 135 Lê Văn Sỹ (mở 24/7)
• Chợ Trần Hữu Trang — 84C Trần Hữu Trang (6:00–17:00) — rau củ tươi, đặc sản địa phương

Xe cộ: gửi xe máy trong nhà miễn phí. Ô tô: bãi đỗ gần nhà có phí — liên hệ host.
Nước nóng: có video hướng dẫn dùng nước nóng (VIDEO: hot-water).
Tiện nghi mọi phòng: TV, điều hòa riêng, phòng tắm riêng, tủ quần áo, bàn làm việc, máy sấy tóc.`;

export const BRANCHES: Branch[] = [
  {
    id: 'cs1',
    name: { vi: 'SpiceHome Cơ sở 1', en: 'SpiceHome Branch 1', zh: 'SpiceHome 一号店', ja: 'SpiceHome 1号館', ko: 'SpiceHome 1지점' },
    short: { vi: 'Cơ sở 1', en: 'Branch 1', zh: '一号店', ja: '1号館', ko: '1지점' },
    address: '124 Trần Hữu Trang, Phú Nhuận, TP.HCM',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=124+Tr%E1%BA%A7n+H%E1%BB%AFu+Trang%2C+Ph%C3%BA+Nhu%E1%BA%ADn%2C+H%E1%BB%93+Ch%C3%AD+Minh',
    rooms: [
      room('101', QUEEN, 'Thanhhai 1_5G', 'Minhh@i010203'),
      room('102', QUEEN, 'SPICEHOME 1F', '124tht@saigon'),
      room('103', KING, 'SPICEHOME 1F', '124tht@saigon'),
      room('201', DOUBLE, 'SPICEHOME 1F', '124tht@saigon'),
      room('203', QUEEN, 'R202', '124tht@saigon'),
    ],
    checkinVideo: 'cs1-checkin',
    arrival: [
      { vi: 'Xe máy gửi trong nhà, miễn phí.', en: 'Motorbikes park inside the house for free.', zh: '摩托车可免费停在屋内。', ja: 'バイクは屋内に無料で駐輪できます。', ko: '오토바이는 집 안에 무료로 주차할 수 있어요.' },
    ],
    laundry: {
      vi: 'Khu giặt phơi miễn phí ở ban công lầu 2. Cắm điện máy giặt, cho đồ và bột giặt (có sẵn), đóng nắp, bấm Bắt đầu — máy chạy khoảng 1 tiếng. Có sào phơi và bàn ủi. Dùng xong nhớ rút điện, đậy nắp.',
      en: 'Free washing & drying area on the 2nd-floor balcony. Plug in the washer, add clothes and detergent (provided), close the lid, press Start — about 1 hour. Drying rack and iron available. Please unplug and close the lid afterwards.',
      zh: '二楼阳台有免费洗衣晾衣区。插上洗衣机电源，放入衣物和洗衣粉（已提供），盖好盖子，按开始——约1小时。有晾衣架和熨斗。用完请拔掉电源并盖好盖子。',
      ja: '2階バルコニーに無料の洗濯・物干しスペースがあります。洗濯機の電源を入れ、衣類と洗剤（備え付け）を入れてフタを閉め、スタートを押してください（約1時間）。物干しとアイロンあり。使用後は電源を抜きフタを閉めてください。',
      ko: '2층 발코니에 무료 세탁·건조 공간이 있어요. 세탁기 전원을 꽂고 옷과 세제(비치)를 넣은 뒤 뚜껑을 닫고 시작을 누르세요 — 약 1시간. 건조대와 다리미가 있어요. 사용 후 전원을 뽑고 뚜껑을 닫아 주세요.',
    },
    promptExtra: `Tự nhận/trả phòng 24/24 — mã khóa gửi qua tin nhắn trước ngày đến. Video hướng dẫn tự nhận phòng 24/24 (mở cửa ra vào): VIDEO: cs1-checkin
Giặt đồ: khu tự giặt phơi miễn phí ở ban công lầu 2. Máy giặt: cắm điện, thêm đồ, thêm bột giặt (có sẵn), đóng nắp kín, bấm Bắt đầu, chạy ~1 tiếng. Có sào phơi và bàn ủi. Dùng xong rút điện, đậy nắp.`,
  },
  {
    id: 'cs2',
    name: { vi: 'SpiceHome Cơ sở 2', en: 'SpiceHome Branch 2', zh: 'SpiceHome 二号店', ja: 'SpiceHome 2号館', ko: 'SpiceHome 2지점' },
    short: { vi: 'Cơ sở 2', en: 'Branch 2', zh: '二号店', ja: '2号館', ko: '2지점' },
    address: '128/4/3 Trần Hữu Trang, Phú Nhuận, TP.HCM',
    mapsUrl: 'https://maps.app.goo.gl/mtPNgqNv52TC2JCn8',
    rooms: [
      room('121', QUEEN, 'SPICEHOMEWIFI128', 'spicehome128@saigon'),
      room('221', QUEEN, 'SPICEHOMEWIFI128', 'spicehome128@saigon'),
      room('222', QUEEN, 'SPICEHOMEWIFI128', 'spicehome128@saigon'),
      room('321', DOUBLE, 'SPICEHOME 3F_5G', '128@saigon'),
    ],
    checkinVideo: 'cs2-checkin',
    selfCheckin: {
      vi: 'Tự nhận phòng bằng hộp khóa (lockbox): mật mã lockbox được gửi cho bạn trước ngày đến. Mở hộp để lấy chìa khóa phòng và thẻ từ.',
      en: 'Self check-in with a lockbox: the lockbox passcode is sent to you before your arrival. Open it to get your room key and key card.',
      zh: '通过密码锁盒自助入住：锁盒密码会在您到达前发送给您。打开锁盒即可取出房间钥匙和门卡。',
      ja: 'キーボックスでセルフチェックイン：キーボックスの暗証番号は到着前にお送りします。開けると部屋の鍵とカードキーが入っています。',
      ko: '키박스로 셀프 체크인: 키박스 비밀번호는 도착 전에 보내 드려요. 키박스를 열어 객실 열쇠와 카드키를 받으세요.',
    },
    rooftop: true,
    arrival: [
      { vi: 'Đi ô tô: đặt điểm đến 128 Trần Hữu Trang (đầu hẻm), đi bộ 1 phút là tới.', en: 'By car: set the destination to 128 Trần Hữu Trang (alley entrance), then walk 1 minute.', zh: '开车：导航至128 Trần Hữu Trang（巷口），步行1分钟即到。', ja: '車の場合：目的地を128 Trần Hữu Trang（路地の入口）に設定し、徒歩1分です。', ko: '차량: 목적지를 128 Trần Hữu Trang(골목 입구)으로 설정한 뒤 1분 걸으면 도착해요.' },
      { vi: 'Xe máy gửi trong nhà, miễn phí.', en: 'Motorbikes park inside the house for free.', zh: '摩托车可免费停在屋内。', ja: 'バイクは屋内に無料で駐輪できます。', ko: '오토바이는 집 안에 무료로 주차할 수 있어요.' },
    ],
    laundry: {
      vi: 'Khu tự giặt sấy miễn phí ở tầng trệt, có máy giặt, máy sấy và bàn ủi.',
      en: 'Free self-service laundry on the ground floor with a washer, dryer and iron.',
      zh: '一楼有免费自助洗衣区，配有洗衣机、烘干机和熨斗。',
      ja: '1階に無料のセルフランドリー（洗濯機・乾燥機・アイロン）があります。',
      ko: '1층에 무료 셀프 세탁실이 있어요 (세탁기, 건조기, 다리미).',
    },
    laundryNote: {
      vi: 'Vui lòng không dùng máy giặt và máy sấy trong giờ yên tĩnh, từ 22:00 đến 6:00 sáng.',
      en: 'Please do not use the washer or dryer during quiet hours, 10 pm – 6 am.',
      zh: '安静时段（晚上10点至早上6点）请勿使用洗衣机和烘干机。',
      ja: '静粛時間（夜10時〜朝6時）は洗濯機・乾燥機を使用しないでください。',
      ko: '조용한 시간(밤 10시 ~ 아침 6시)에는 세탁기와 건조기를 사용하지 말아 주세요.',
    },
    promptExtra: `Google Maps: https://maps.app.goo.gl/mtPNgqNv52TC2JCn8
Đi ô tô: đặt điểm đến 128 Trần Hữu Trang, Phú Nhuận (lối vào hẻm), đi bộ 1 phút là đến nhà.
Tự nhận/trả phòng 24/24 bằng hộp khóa (lockbox): mật mã lockbox gửi cho khách trước ngày đến; mở lockbox để lấy chìa khóa phòng và thẻ từ (key card). Video hướng dẫn tự nhận phòng 24/24: VIDEO: cs2-checkin
Cửa sân thượng: chạm tay lên mặt khóa (KHÔNG chạm nút tròn/vân tay) → bàn phím sáng → nhập 0-0-[số phòng] → bấm #. Ví dụ phòng 121: 00121#. Sân thượng chỉ mở 6:00–22:00.
Giặt đồ: khu tự giặt sấy miễn phí ở tầng trệt, có máy giặt, máy sấy, bàn ủi. LƯU Ý QUAN TRỌNG (luôn nhắc khi khách hỏi giặt/sấy): KHÔNG dùng máy giặt và máy sấy trong giờ yên tĩnh 22:00–6:00.`,
  },
];

export const findBranch = (id: string | null | undefined): Branch | null => BRANCHES.find(b => b.id === id) ?? null;
export const findRoom = (b: Branch, no: string | null | undefined): Room | null => b.rooms.find(r => r.no === no) ?? null;
export const isBranchId = (v: unknown): v is BranchId => v === 'cs1' || v === 'cs2';
export const isVideoKey = (v: unknown): v is VideoKey => typeof v === 'string' && v in VIDEOS;
