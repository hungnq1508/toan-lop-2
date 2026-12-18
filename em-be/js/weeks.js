/**
 * Trang "Hành trình của em" – NỘI DUNG từng tuần (chỉ là dữ liệu, sửa nội dung không cần sửa logic).
 *
 * Số đo: số TRUNG BÌNH tham khảo, làm tròn, tổng hợp từ các bảng tăng trưởng thai nhi theo tuần
 * phổ biến (chiều dài ước tính và cân nặng ước tính). Trước tuần 20 đo từ đầu đến mông,
 * từ tuần 20 đo từ đầu đến gót chân. ⚠️ Cần đối chiếu với nguồn y khoa (xem tài liệu yêu cầu,
 * Phụ lục B) và ghi tên nguồn vào đây trước khi phát hành.
 * Nguồn đã đối chiếu: (chưa có)
 *
 * Quy tắc viết (cho bé 7 tuổi): mỗi mục tối đa 2 câu, không dùng từ y khoa, không có nội dung
 * gây lo lắng. Chỗ trống: {em} {Em} = tên ở nhà của em bé hoặc "em"; {anhChi} {AnhChi} = anh / chị / con.
 *
 * Trường của một tuần:
 *   w       tuần thai
 *   mm|cm   chiều dài (số nguyên); lenText nếu quá nhỏ để đo
 *   g       cân nặng (gam, số nguyên); gLess: true = "chưa tới 1 g"
 *   size    [emoji, tên] – "em to bằng…" (emoji rỗng = vẽ hạt nhỏ)
 *   lcmp    so sánh chiều dài với đồ vật (không bắt buộc)
 *   wcmp    so sánh cân nặng với đồ vật (không bắt buộc)
 *   mark    mốc đặc biệt { icon, title }
 *   can     em làm được gì · fun  bí mật vui · todo  việc anh/chị làm cho em
 *   note    ghi chú riêng của tuần (không bắt buộc)
 *   food    mẹ ăn gì cho em lớn (bản 1.1.0):
 *             items  2–3 món [emoji, tên] – món ăn quen thuộc, dễ tìm ở Việt Nam
 *             why    câu cho bé (tối đa 2 câu): món đó giúp em lớn thế nào
 *             tip    dòng chữ nhỏ cho bố mẹ: chất cần chú ý tuần này
 *           Gợi ý chung theo khuyến nghị dinh dưỡng phổ biến cho mẹ mang thai (folate, sắt, can-xi,
 *           chất đạm, omega-3/DHA, i-ốt, vitamin A/C, chất xơ, nước). Không phải thực đơn hay lời
 *           khuyên y khoa; không nhắc thuốc bổ, liều lượng, món cần kiêng. ⚠️ Cần đối chiếu nguồn
 *           (tài liệu yêu cầu, Phụ lục B) trước khi phát hành.
 */

export const START = {
  w: 2,
  lenText: 'nhỏ hơn hạt cát',
  size: ['✨', 'hạt bụi lấp lánh'],
  title: 'Ngày đầu tiên của {em}',
  icon: '🌱',
  can: 'Hôm nay {em} bắt đầu lớn lên trong bụng mẹ. {Em} chỉ là một chấm nhỏ xíu, mắt mình chưa nhìn thấy được.',
  fun: 'Ai cũng từng nhỏ xíu như vậy đó, kể cả {anhChi} và bố mẹ!',
  todo: '{AnhChi} hãy ôm mẹ thật chặt và thì thầm: "Chào em!"',
  food: {
    items: [['🥬', 'rau xanh đậm'], ['🫘', 'các loại đậu'], ['🍊', 'quả cam']],
    why: 'Từ hôm nay mẹ ăn thật nhiều rau xanh và đậu. Trong đó có chất giúp {em} xây những viên gạch đầu tiên.',
    tip: 'folate (vitamin B9) từ rau xanh đậm và các loại đậu',
  },
};

export const WEEKS = [
  {
    w: 3, lenText: 'nhỏ xíu, mắt chưa nhìn thấy', size: ['✨', 'đầu cây kim'],
    can: '{Em} tách ra thành rất nhiều phần nhỏ xíu. {Em} đi tìm một chỗ ở thật ấm áp trong bụng mẹ.',
    fun: 'Chỗ ở của {em} giống như một ngôi nhà nhỏ có giường êm và lò sưởi ấm.',
    todo: '{AnhChi} vẽ một ngôi nhà thật đẹp tặng {em} nhé.',
    food: {
      items: [['🥦', 'bông cải xanh'], ['🥚', 'trứng gà'], ['🍚', 'cơm']],
      why: 'Mẹ ăn đủ ba bữa để có sức nuôi {em}. Rau xanh và trứng giúp những phần nhỏ xíu của {em} lớn lên.',
      tip: 'đủ ba bữa, thêm folate và chất đạm',
    },
  },
  {
    w: 4, mm: 1, size: ['', 'hạt cát'], lcmp: 'bằng hạt cát',
    can: '{Em} đã dọn vào ngôi nhà ấm áp trong bụng mẹ. Khoảng tuần này bố mẹ biết tin vui là có {em}!',
    fun: 'Lúc này {em} chỉ dài khoảng 1 mm, bằng một hạt cát thôi.',
    todo: '{AnhChi} hỏi bố mẹ xem hôm biết tin có {em}, bố mẹ vui thế nào nhé.',
    food: {
      items: [['🥬', 'rau cải bó xôi'], ['🍊', 'quả cam'], ['💧', 'nước lọc']],
      why: 'Rau xanh đậm là món quà đầu tiên mẹ gửi cho {em}. Mẹ uống đủ nước để ngôi nhà của {em} luôn sạch và mát.',
      tip: 'folate từ rau xanh đậm, uống đủ nước',
    },
  },
  {
    w: 5, mm: 2, size: ['', 'hạt vừng'], lcmp: 'bằng hạt vừng',
    can: 'Trái tim và bộ não của {em} bắt đầu được xây. {Em} lớn gấp đôi tuần trước rồi.',
    fun: '{Em} bây giờ bằng hạt vừng rắc trên bánh đó!',
    todo: '{AnhChi} tìm một hạt vừng trong bếp để xem {em} nhỏ cỡ nào nhé.',
    food: {
      items: [['🫘', 'đậu xanh, đậu đen'], ['🥦', 'bông cải xanh'], ['🍞', 'bánh mì nguyên cám']],
      why: 'Đậu và rau xanh có chất giúp xây bộ não và trái tim của {em}. Mẹ ăn mỗi ngày một ít nhé.',
      tip: 'folate cho não và tim đang hình thành',
    },
  },
  {
    w: 6, mm: 5, size: ['🫘', 'hạt đậu'], mark: { icon: '💗', title: 'Tim {em} bắt đầu đập' },
    can: 'Trái tim nhỏ của {em} bắt đầu đập rồi! Tim {em} đập nhanh hơn tim {anhChi} nhiều.',
    fun: 'Bác sĩ có thể nhìn thấy tim {em} đập trên màn hình máy siêu âm.',
    todo: '{AnhChi} đặt tay lên ngực mình để nghe tim mình đập nhé.',
    food: {
      items: [['🍌', 'quả chuối'], ['🍞', 'bánh mì'], ['🥣', 'cháo trắng']],
      why: 'Có hôm mẹ thấy ngán, khó ăn, nên mẹ ăn ít một và chia thành nhiều bữa nhỏ. Chuối và bánh mì mềm giúp mẹ dễ ăn hơn.',
      tip: 'chia nhiều bữa nhỏ, chọn món dễ ăn',
    },
  },
  {
    w: 7, cm: 1, gLess: true, size: ['🥜', 'hạt lạc'], wcmp: 'nhẹ hơn một chiếc kẹp giấy',
    can: 'Hai mầm tay và hai mầm chân của {em} nhú ra như mái chèo nhỏ. {Em} còn có một cái đuôi bé xíu, rồi nó sẽ biến mất.',
    fun: 'Đầu của {em} to gần bằng nửa người {em} đó!',
    todo: '{AnhChi} so thử một hạt lạc với ngón tay út của mình nhé.',
    food: {
      items: [['🥚', 'trứng gà'], ['🍗', 'thịt gà'], ['🥛', 'sữa']],
      why: 'Trứng và thịt gà có nhiều chất đạm. Chất đạm giống như gạch để xây tay chân cho {em}.',
      tip: 'chất đạm từ trứng, thịt, sữa',
    },
  },
  {
    w: 8, cm: 2, g: 1, size: ['🍇', 'quả nho'], wcmp: 'bằng một chiếc kẹp giấy',
    can: '{Em} bắt đầu cựa quậy, nhưng mẹ chưa cảm thấy đâu. Mắt, mũi, tai của {em} đang thành hình.',
    fun: '{Em} cựa quậy mà mẹ không biết, giống như con cá nhỏ bơi trong bể.',
    todo: '{AnhChi} kể cho {em} nghe hôm nay ở trường có gì vui nhé.',
    food: {
      items: [['🥕', 'cà rốt'], ['🍠', 'khoai lang'], ['🥚', 'trứng gà']],
      why: 'Cà rốt và khoai lang màu cam giúp đôi mắt của {em} thành hình thật đẹp.',
      tip: 'vitamin A từ rau củ màu cam',
    },
  },
  {
    w: 9, cm: 2, g: 2, size: ['🍒', 'quả anh đào'], wcmp: 'bằng 2 chiếc kẹp giấy', mark: { icon: '🖐️', title: '{Em} có ngón tay' },
    can: '{Em} đã có ngón tay, ngón chân rồi. Các ngón còn dính vào nhau như chân vịt.',
    fun: 'Vài tuần nữa các ngón sẽ tách ra, đủ 10 ngón tay như {anhChi}.',
    todo: '{AnhChi} đếm 10 ngón tay của mình rồi kể cho {em} nghe nhé.',
    food: {
      items: [['🐟', 'cá'], ['🫘', 'đậu phụ'], ['🥬', 'rau xanh']],
      why: 'Cá và đậu phụ cho {em} chất đạm để ngón tay, ngón chân dài ra.',
      tip: 'chất đạm từ cá, đậu phụ',
    },
  },
  {
    w: 10, cm: 3, g: 4, size: ['🍓', 'quả dâu tây'], wcmp: 'gần bằng một viên bi',
    can: '{Em} có thể co tay, co chân. Mầm răng sữa đã nằm sẵn trong lợi của {em}.',
    fun: 'Răng sữa của {em} chuẩn bị từ bây giờ, nhưng phải chờ sau khi chào đời mấy tháng mới mọc.',
    todo: '{AnhChi} đánh răng thật sạch để sau này dạy {em} đánh răng nhé.',
    food: {
      items: [['🥛', 'sữa'], ['🥣', 'sữa chua'], ['🫘', 'đậu phụ']],
      why: 'Sữa và sữa chua có nhiều can-xi để {em} làm răng sữa. Răng của {anhChi} cũng được làm từ can-xi đó!',
      tip: 'can-xi từ sữa, sữa chua, đậu phụ',
    },
  },
  {
    w: 11, cm: 4, g: 7, size: ['🧄', 'củ tỏi'], wcmp: 'bằng một chiếc bút chì',
    can: '{Em} biết duỗi người, xoay đầu và đạp nhẹ.',
    fun: '{Em} cử động suốt ngày như đang tập thể dục, nhưng vẫn nhỏ quá nên mẹ chưa cảm thấy.',
    todo: '{AnhChi} tập vài động tác thể dục cùng {em} nhé.',
    food: {
      items: [['🍊', 'quả cam'], ['🥝', 'quả kiwi'], ['🫑', 'ớt chuông']],
      why: 'Hoa quả nhiều màu có vitamin C, giúp da và thịt của {em} chắc khoẻ.',
      tip: 'vitamin C từ hoa quả nhiều màu',
    },
  },
  {
    w: 12, cm: 5, g: 14, size: ['🍋', 'quả chanh'], lcmp: 'bằng cục tẩy của {anhChi}', wcmp: 'bằng 3 viên bi',
    can: '{Em} biết nắm tay và mút ngón tay rồi. Móng tay của {em} bắt đầu mọc.',
    fun: 'Móng tay của {em} nhỏ xíu xiu, nhỏ hơn cả hạt gạo!',
    todo: '{AnhChi} hát một bài hát thật vui cho {em} nghe nhé.',
    food: {
      items: [['🥩', 'thịt bò nạc'], ['🥜', 'hạt lạc'], ['🥚', 'trứng gà']],
      why: 'Thịt bò và hạt lạc giúp móng tay, móng chân của {em} mọc đều.',
      tip: 'kẽm và chất đạm từ thịt bò, các loại hạt',
    },
  },
  {
    w: 13, cm: 7, g: 23, size: ['🍑', 'quả đào'], wcmp: 'bằng một cục tẩy to', mark: { icon: '☝️', title: '{Em} có vân tay riêng' },
    can: '{Em} đã có vân tay riêng ở đầu ngón tay. Trên cả thế giới không ai có vân tay giống {em}.',
    fun: 'Vân tay của {anhChi} cũng có một không hai đó. Mỗi người một kiểu!',
    todo: '{AnhChi} chấm ngón tay vào màu nước rồi in lên giấy để xem vân tay của mình nhé.',
    food: {
      items: [['🍠', 'khoai lang'], ['🥣', 'yến mạch'], ['🍎', 'quả táo']],
      why: 'Khoai lang, yến mạch và táo giúp bụng mẹ nhẹ nhàng, dễ chịu. Mẹ khoẻ thì {em} cũng vui.',
      tip: 'chất xơ từ khoai, yến mạch, hoa quả',
    },
  },
  {
    w: 14, cm: 9, g: 43, size: ['🍊', 'quả cam'], wcmp: 'gần bằng một quả trứng gà',
    can: '{Em} biết nhăn mặt, nheo mắt và chu môi. Có khi {em} đang làm mặt xấu đó!',
    fun: 'Trên người {em} mọc một lớp lông tơ mềm mịn để giữ ấm.',
    todo: '{AnhChi} thi làm mặt xấu với {em} nhé, chắc chắn {anhChi} thắng!',
    food: {
      items: [['🐟', 'cá hồi'], ['🥑', 'quả bơ'], ['🌰', 'hạt óc chó']],
      why: 'Cá hồi và quả bơ có chất béo tốt giúp não của {em} lớn nhanh.',
      tip: 'omega-3 (DHA) từ cá hồi, chất béo tốt từ quả bơ',
    },
  },
  {
    w: 15, cm: 10, g: 70, size: ['🍎', 'quả táo'], lcmp: 'bằng nửa cái thước kẻ 20 cm', wcmp: 'bằng một quả trứng vịt',
    can: '{Em} cảm nhận được ánh sáng qua bụng mẹ. Khi có đèn sáng chiếu vào bụng mẹ, {em} có thể quay đi.',
    fun: 'Mắt của {em} vẫn nhắm, nhưng {em} vẫn biết khi nào sáng, khi nào tối.',
    todo: '{AnhChi} kể cho {em} nghe trời hôm nay nắng hay mưa nhé.',
    food: {
      items: [['🥕', 'cà rốt'], ['🥦', 'bông cải xanh'], ['🥚', 'trứng gà']],
      why: 'Rau củ màu cam và màu xanh giúp đôi mắt của {em} nhận ra ánh sáng.',
      tip: 'vitamin A từ rau củ màu cam, màu xanh',
    },
  },
  {
    w: 16, cm: 12, g: 100, size: ['🥑', 'quả bơ'], wcmp: 'bằng một hộp sữa chua',
    can: 'Chân của {em} dài ra và khoẻ hơn, {em} đạp nhiều hơn. Khoảng tuần này bác sĩ có thể biết {em} là em trai hay em gái.',
    fun: '{Em} đã biết ngáp và vươn vai như vừa ngủ dậy.',
    todo: '{AnhChi} đoán xem {em} là em trai hay em gái, rồi chờ bố mẹ báo tin nhé.',
    food: {
      items: [['🥛', 'sữa'], ['🐟', 'cá nhỏ kho nhừ cả xương'], ['🥬', 'cải xanh']],
      why: 'Xương chân của {em} đang dài ra nên cần nhiều can-xi. Cá nhỏ kho nhừ ăn được cả xương, có rất nhiều can-xi!',
      tip: 'can-xi cho xương',
    },
  },
  {
    w: 17, cm: 13, g: 140, size: ['🍐', 'quả lê'], wcmp: 'bằng một ổ bánh mì',
    can: '{Em} có lớp mỡ đầu tiên để giữ ấm. Xương của {em} cứng dần lên.',
    fun: 'Lớp mỡ của {em} giống như chiếc áo khoác mặc bên trong.',
    todo: '{AnhChi} chọn một chiếc áo thật xinh để sau này tặng {em} nhé.',
    food: {
      items: [['🥑', 'quả bơ'], ['🥜', 'các loại hạt'], ['🫒', 'dầu ô liu']],
      why: 'Một chút chất béo tốt từ quả bơ và các loại hạt giúp {em} may chiếc áo mỡ giữ ấm.',
      tip: 'chất béo tốt từ quả bơ, các loại hạt, dầu ô liu',
    },
  },
  {
    w: 18, cm: 14, g: 190, size: ['🫑', 'quả ớt chuông'], wcmp: 'bằng một chiếc điện thoại', mark: { icon: '🎵', title: '{Em} nghe được âm thanh' },
    can: 'Tai của {em} bắt đầu nghe được âm thanh. {Em} nghe tiếng tim mẹ đập thình thịch.',
    fun: 'Tiếng nói bên ngoài đến tai {em} hơi nhỏ, giống như khi mình nghe tiếng nói dưới nước.',
    todo: '{AnhChi} ghé sát bụng mẹ và nói: "Em ơi, {anhChi} đây!"',
    food: {
      items: [['🐟', 'cá'], ['🥚', 'trứng gà'], ['🧂', 'muối i-ốt để nêm']],
      why: 'Cá, trứng và muối i-ốt giúp bộ não và đôi tai của {em} lớn lên. Bây giờ {em} còn nghe được cả tiếng bụng mẹ kêu ọc ọc khi đói đó!',
      tip: 'i-ốt (nêm bằng muối i-ốt) và omega-3 từ cá',
    },
  },
  {
    w: 19, cm: 15, g: 240, size: ['🥭', 'quả xoài'], wcmp: 'bằng một cốc nước đầy',
    can: 'Da {em} được phủ một lớp kem trắng mềm để bảo vệ. {Em} ngủ và thức thường xuyên hơn.',
    fun: 'Lớp kem đó giống như kem dưỡng da, giúp da {em} không bị nhăn khi ở trong nước.',
    todo: '{AnhChi} giúp mẹ lấy một cốc nước nhé, mẹ và {em} sẽ rất vui.',
    food: {
      items: [['💧', 'nước lọc'], ['🍉', 'dưa hấu'], ['🥒', 'dưa chuột']],
      why: 'Mẹ uống nhiều nước để bể nước ấm của {em} luôn đầy. Dưa hấu và dưa chuột cũng có rất nhiều nước.',
      tip: 'uống đủ nước, thêm rau quả mọng nước',
    },
  },
  {
    w: 20, cm: 25, g: 300, size: ['🍌', 'quả chuối'], lcmp: 'dài hơn thước kẻ 20 cm', wcmp: 'gần bằng một lon nước ngọt',
    mark: { icon: '🏁', title: '{Em} đi được nửa đường' },
    can: 'Khoảng thời gian này mẹ bắt đầu thấy {em} đạp. {Em} đạp nhẹ như có con bướm vỗ cánh trong bụng mẹ.',
    fun: 'Hôm nay {em} đã đi được nửa đường rồi! Còn khoảng 20 tuần nữa là gặp nhau.',
    todo: '{AnhChi} đặt tay lên bụng mẹ và chờ xem {em} có đạp không nhé.',
    food: {
      items: [['🥩', 'thịt bò nạc'], ['🫘', 'các loại đậu'], ['🍊', 'quả cam']],
      why: 'Thịt bò và đậu có chất sắt giúp mẹ và {em} khoẻ. Ăn kèm quả cam thì chất sắt vào người dễ hơn.',
      tip: 'chất sắt, ăn kèm vitamin C để hấp thu tốt hơn',
    },
    note: 'Từ tuần này, bác sĩ đo {em} từ đỉnh đầu đến gót chân, nên {em} "dài" hơn hẳn đó!',
  },
  {
    w: 21, cm: 27, g: 360, size: ['🥕', 'củ cà rốt'], wcmp: 'bằng một lon nước ngọt',
    can: '{Em} uống nước trong bể nước ấm của mình. Có lúc {em} bị nấc cụt làm bụng mẹ giật nhẹ.',
    fun: '{Em} đã biết nếm vị: mẹ ăn gì, {em} cũng được nếm một chút.',
    todo: '{AnhChi} cùng mẹ ăn một món rau quả thật ngon cho {em} nếm nhé.',
    food: {
      items: [['🥕', 'cà rốt'], ['🥦', 'bông cải xanh'], ['🍎', 'quả táo']],
      why: '{Em} nếm được món mẹ ăn rồi. Mẹ ăn nhiều rau quả để {em} quen vị rau ngay từ bây giờ.',
      tip: 'rau quả đa dạng màu sắc',
    },
  },
  {
    w: 22, cm: 28, g: 430, size: ['🥒', 'quả dưa chuột to'], wcmp: 'bằng một quyển truyện dày',
    can: '{Em} đã có lông mày và lông mi. {Em} biết sờ mặt và nắm lấy chân mình.',
    fun: 'Lông mày của {em} lúc này màu trắng, chưa có màu đen đâu.',
    todo: '{AnhChi} đọc một quyển truyện thật hay cho {em} nghe nhé.',
    food: {
      items: [['🥚', 'trứng gà'], ['🦐', 'tôm'], ['🫘', 'đậu phụ']],
      why: 'Trứng, tôm và đậu phụ có chất đạm giúp {em} mọc lông mày, lông mi và tóc.',
      tip: 'chất đạm từ trứng, tôm, đậu phụ',
    },
  },
  {
    w: 23, cm: 29, g: 500, size: ['🌽', 'bắp ngô'], wcmp: 'bằng một chai nước nhỏ 500 ml',
    can: '{Em} bắt đầu nhận ra giọng của {anhChi} và bố mẹ. Nghe nhạc, {em} có thể cựa quậy theo.',
    fun: '{Em} thích nghe những giọng nói quen thuộc nhất, như giọng của {anhChi}.',
    todo: 'Ngày nào {anhChi} cũng chào {em} một câu, để {em} nhớ giọng {anhChi} nhé.',
    food: {
      items: [['🐟', 'cá hồi'], ['🌰', 'hạt óc chó'], ['🥚', 'trứng gà']],
      why: 'Não của {em} đang học nhận ra giọng nói. Cá và hạt óc chó giúp não {em} học thật giỏi.',
      tip: 'omega-3 (DHA) và choline từ cá, trứng, hạt óc chó',
    },
  },
  {
    w: 24, cm: 30, g: 600, size: ['🥦', 'cây súp lơ xanh'], lcmp: 'dài hơn thước kẻ 20 cm của {anhChi} 10 cm', wcmp: 'bằng 6 hộp sữa chua',
    can: 'Bàn chân của {em} đã có vân chân. Phổi của {em} đang tập lớn để sau này thở.',
    fun: '{Em} đã dài hơn thước kẻ 20 cm của {anhChi} rồi!',
    todo: '{AnhChi} lấy thước kẻ đặt cạnh bụng mẹ để so với {em} nhé.',
    food: {
      items: [['🍊', 'quả cam'], ['🫑', 'ớt chuông'], ['🥦', 'bông cải xanh']],
      why: 'Rau quả nhiều màu cho {em} đủ loại vitamin để lớn đều. Mỗi bữa mẹ ăn một đĩa rau thật đầy nhé.',
      tip: 'vitamin từ rau quả nhiều màu',
    },
  },
  {
    w: 25, cm: 35, g: 660, size: ['🍠', 'củ khoai lang to'], wcmp: 'bằng một quả bóng rổ',
    can: 'Tóc của {em} bắt đầu mọc. {Em} biết giật mình khi nghe tiếng động to.',
    fun: 'Chưa ai biết tóc {em} sẽ xoăn hay thẳng, dày hay mỏng. Thật hồi hộp!',
    todo: '{AnhChi} nói nhỏ nhẹ khi ở gần mẹ để {em} không giật mình nhé.',
    food: {
      items: [['🥚', 'trứng gà'], ['🥩', 'thịt nạc'], ['🫘', 'các loại đậu']],
      why: 'Tóc của {em} cần chất đạm để mọc. Trứng, thịt và đậu đều có nhiều chất đạm.',
      tip: 'chất đạm từ trứng, thịt, đậu',
    },
  },
  {
    w: 26, cm: 36, g: 760, size: ['🥥', 'quả dừa nhỏ'], wcmp: 'bằng 3 cốc nước đầy', mark: { icon: '👀', title: '{Em} sắp mở mắt' },
    can: 'Khoảng tuần này đến tuần 28, {em} bắt đầu mở mắt. {Em} chớp mắt lần đầu tiên trong đời.',
    fun: 'Trong bụng mẹ hơi tối, nên {em} chỉ thấy ánh sáng mờ mờ màu hồng cam.',
    todo: '{AnhChi} cùng bố mẹ chiếu đèn pin nhẹ nhàng lên bụng mẹ, có khi {em} sẽ cựa quậy đó.',
    food: {
      items: [['🥕', 'cà rốt'], ['🍠', 'khoai lang'], ['🐟', 'cá']],
      why: '{Em} sắp mở mắt rồi! Cà rốt, khoai lang và cá giúp đôi mắt của {em} sáng.',
      tip: 'vitamin A và omega-3 cho mắt',
    },
  },
  {
    w: 27, cm: 37, g: 880, size: ['🍈', 'quả dưa lưới nhỏ'], wcmp: 'gần bằng một chai nước 1 lít',
    can: '{Em} ngủ và thức có giờ giấc. Khi ngủ, có thể {em} đang nằm mơ.',
    fun: 'Không ai biết {em} mơ thấy gì. Có khi {em} mơ thấy {anhChi} đó!',
    todo: 'Tối nay {anhChi} chúc {em} ngủ ngon trước khi đi ngủ nhé.',
    food: {
      items: [['🥑', 'quả bơ'], ['🌰', 'hạt óc chó'], ['🐟', 'cá']],
      why: 'Bộ não của {em} lớn rất nhanh trong lúc ngủ. Chất béo tốt trong cá và các loại hạt giúp não {em} lớn.',
      tip: 'omega-3 (DHA) cho não',
    },
  },
  {
    w: 28, cm: 38, g: 1000, size: ['🍆', 'quả cà tím to'], wcmp: 'bằng một chai nước 1 lít',
    can: '{Em} nặng khoảng 1 kg rồi! {Em} biết chớp mắt và quay đầu tìm ánh sáng.',
    fun: '1 lít nước nặng khoảng 1 kg, nên {em} bây giờ nặng bằng một chai nước 1 lít.',
    todo: '{AnhChi} thử bế một chai nước 1 lít xem {em} nặng cỡ nào nhé.',
    food: {
      items: [['🥩', 'thịt bò nạc'], ['🫘', 'các loại đậu'], ['🥬', 'rau xanh đậm']],
      why: '{Em} lớn nhanh nên cần nhiều chất sắt hơn. Thịt bò, đậu và rau xanh đậm giúp mẹ và {em} khoẻ.',
      tip: 'chất sắt (giai đoạn cuối cần nhiều hơn)',
    },
  },
  {
    w: 29, cm: 39, g: 1200, size: ['🍆🍆', '2 quả cà tím to'], wcmp: 'nặng hơn chai nước 1 lít một chút',
    can: '{Em} đạp mạnh hơn, mẹ cảm thấy rõ hơn. Có khi nhìn thấy cả bụng mẹ động đậy.',
    fun: '{Em} có thể đạp mẹ cả lúc mẹ đang ngủ đó!',
    todo: '{AnhChi} cùng mẹ đếm xem tối nay {em} đạp mấy cái nhé.',
    food: {
      items: [['🥛', 'sữa'], ['🥣', 'sữa chua'], ['🫘', 'đậu phụ']],
      why: 'Xương của {em} cứng cáp dần để đạp thật khoẻ. Sữa, sữa chua và đậu phụ cho {em} nhiều can-xi.',
      tip: 'can-xi từ sữa, sữa chua, đậu phụ',
    },
  },
  {
    w: 30, cm: 40, g: 1300, size: ['🥬', 'bắp cải'], wcmp: 'bằng một chú mèo con',
    can: '{Em} phân biệt được sáng và tối. Mắt {em} nhìn theo được ánh sáng.',
    fun: 'Bộ não của {em} đang lớn rất nhanh, càng ngày càng có nhiều nếp gấp.',
    todo: '{AnhChi} chọn một món đồ chơi của mình để dành tặng {em} nhé.',
    food: {
      items: [['🐟', 'cá hồi'], ['🥚', 'trứng gà'], ['🥜', 'hạnh nhân']],
      why: 'Bộ não của {em} đang có thêm nhiều nếp gấp. Cá và trứng là món mà bộ não rất thích.',
      tip: 'omega-3 (DHA) và choline cho não',
    },
  },
  {
    w: 31, cm: 41, g: 1500, size: ['🍍', 'quả dứa'], wcmp: 'bằng một chai nước to 1 lít rưỡi',
    can: '{Em} quay đầu sang hai bên được. {Em} còn biết bắt lấy chân mình.',
    fun: '{Em} có thể nhận ra bài hát mà {anhChi} hát nhiều lần.',
    todo: '{AnhChi} chọn một bài hát riêng và hát cho {em} nghe mỗi ngày nhé.',
    food: {
      items: [['🍠', 'khoai lang'], ['🍌', 'quả chuối'], ['🥣', 'yến mạch']],
      why: 'Bụng mẹ to dần nên mẹ ăn nhiều bữa nhỏ trong ngày. Khoai lang, chuối và yến mạch giúp mẹ no lâu, nhẹ bụng.',
      tip: 'chất xơ, chia nhiều bữa nhỏ',
    },
  },
  {
    w: 32, cm: 42, g: 1700, size: ['🥥🥥', '2 quả dừa'], wcmp: 'gần bằng 2 chai nước 1 lít',
    can: '{Em} tập thở bằng cách hít nước ra vào, dù chưa cần thở. Móng chân của {em} đã mọc đủ.',
    fun: '{Em} tập thở trước để khi chào đời là thở ngay được, giỏi chưa!',
    todo: '{AnhChi} hít thật sâu rồi thở ra thật chậm cùng mẹ, giống {em} đang tập vậy.',
    food: {
      items: [['🍊', 'quả cam'], ['🥝', 'quả kiwi'], ['🍓', 'dâu tây']],
      why: 'Vitamin C trong cam, kiwi và dâu tây giúp da và móng của {em} chắc khoẻ.',
      tip: 'vitamin C từ hoa quả',
    },
  },
  {
    w: 33, cm: 44, g: 1900, size: ['🍉', 'quả dưa hấu nhỏ'], wcmp: 'gần bằng 2 chai nước 1 lít',
    can: 'Xương của {em} cứng dần, chỉ có đầu là vẫn còn mềm. {Em} ngủ nhiều và lớn nhanh.',
    fun: 'Đầu {em} còn mềm một chút, nên khi bế em bé phải luôn đỡ đầu thật nhẹ.',
    todo: '{AnhChi} tập bế búp bê và đỡ đầu thật nhẹ, để sau này bế {em} nhé.',
    food: {
      items: [['🥛', 'sữa'], ['🐟', 'cá nhỏ kho nhừ cả xương'], ['🥬', 'cải xanh']],
      why: 'Xương của {em} đang cứng dần nên cần thật nhiều can-xi. Một cốc sữa mỗi ngày là món quà cho xương của {em}.',
      tip: 'can-xi cho xương',
    },
  },
  {
    w: 34, cm: 45, g: 2100, size: ['💧💧', '2 chai nước 1 lít'], wcmp: 'bằng 2 chai nước 1 lít',
    can: '{Em} béo lên, má tròn hơn. Da {em} không còn nhăn nữa.',
    fun: 'Mỗi tuần bây giờ {em} nặng thêm khoảng bằng 2 hộp sữa chua.',
    todo: '{AnhChi} giúp mẹ xếp quần áo nhỏ xíu của {em} vào tủ nhé.',
    food: {
      items: [['🍚', 'cơm'], ['🍗', 'thịt gà'], ['🥦', 'rau xanh']],
      why: '{Em} đang béo lên, má tròn xoe. Mẹ ăn đủ cơm, thịt và rau, ít đồ ngọt là {em} lớn vừa đẹp.',
      tip: 'bữa ăn cân đối, hạn chế đồ ngọt',
    },
  },
  {
    w: 35, cm: 46, g: 2400, size: ['🍈🍈', '2 quả dưa lưới'], wcmp: 'hơn 2 chai nước 1 lít',
    can: 'Ngôi nhà của {em} chật dần, {em} ít lộn nhào hơn. {Em} vẫn vươn vai và đạp mẹ.',
    fun: 'Giờ {em} giống như đang nằm trong một chiếc túi ngủ vừa khít.',
    todo: '{AnhChi} giúp mẹ nhặt đồ rơi dưới sàn nhé, vì bụng mẹ to rồi khó cúi.',
    food: {
      items: [['💧', 'nước lọc'], ['🍉', 'dưa hấu'], ['🍌', 'quả chuối']],
      why: 'Nhà của {em} chật rồi nên bụng mẹ không chứa được nhiều đồ ăn một lúc. Mẹ ăn ít một, nhiều bữa và uống đủ nước nhé.',
      tip: 'uống đủ nước, chia nhiều bữa nhỏ',
    },
  },
  {
    w: 36, cm: 47, g: 2600, size: ['🥥🥥🥥', '3 quả dừa'], wcmp: 'bằng một chú cún con', mark: { icon: '🔄', title: '{Em} quay đầu xuống' },
    can: 'Khoảng tuần này {em} quay đầu xuống dưới để chuẩn bị ra. {Em} đang tập bú bằng cách mút tay.',
    fun: '{Em} lộn ngược như đang tập trồng cây chuối đó!',
    todo: '{AnhChi} cùng bố mẹ chuẩn bị túi đồ đi đón {em} nhé.',
    food: {
      items: [['🥚', 'trứng gà'], ['🫘', 'các loại đậu'], ['🥦', 'bông cải xanh']],
      why: 'Trứng, đậu và rau xanh giúp {em} chuẩn bị thật khoẻ cho ngày chào đời.',
      tip: 'chất đạm và chất sắt',
    },
  },
  {
    w: 37, cm: 49, g: 2900, size: ['🍉', 'quả dưa hấu'], wcmp: 'gần bằng 3 chai nước 1 lít', mark: { icon: '✅', title: '{Em} đủ tháng' },
    can: '{Em} đã đủ tháng rồi! Từ bây giờ {em} có thể chào đời bất cứ lúc nào.',
    fun: 'Không ai biết chính xác ngày {em} ra, kể cả bác sĩ. Cả nhà cùng chờ bất ngờ nhé!',
    todo: '{AnhChi} vẽ một tấm thiệp "Chào mừng em" để dán ở cửa phòng nhé.',
    food: {
      items: [['🍠', 'khoai lang'], ['🍎', 'quả táo'], ['🍚', 'gạo lứt']],
      why: '{Em} đủ tháng rồi, mẹ vẫn ăn uống đều đặn như mọi ngày. Món ăn có nhiều rau củ giúp bụng mẹ nhẹ nhàng, dễ chịu.',
      tip: 'chất xơ, ăn uống đều đặn',
    },
  },
  {
    w: 38, cm: 50, g: 3100, size: ['💧💧💧', '3 chai nước 1 lít'], wcmp: 'bằng 3 chai nước 1 lít',
    can: '{Em} đã sẵn sàng, chỉ chờ ngày gặp cả nhà. {Em} biết nắm thật chặt bàn tay.',
    fun: 'Khi chào đời, {em} sẽ nắm chặt ngón tay của ai đặt vào lòng bàn tay {em}.',
    todo: '{AnhChi} tập trước những câu đầu tiên sẽ nói với {em} khi gặp nhé.',
    food: {
      items: [['🍌', 'quả chuối'], ['🥛', 'sữa'], ['🍞', 'bánh mì']],
      why: 'Mẹ cần nhiều sức để đón {em}. Những bữa ăn nhỏ, đủ chất giúp mẹ luôn khoẻ.',
      tip: 'năng lượng từ bữa nhỏ, đủ chất',
    },
  },
  {
    w: 39, cm: 51, g: 3300, size: ['🎒', 'cặp sách đầy sách'], wcmp: 'bằng chiếc cặp sách đầy sách của {anhChi}',
    can: '{Em} vẫn lớn thêm từng ngày. Phổi của {em} đã sẵn sàng cho hơi thở đầu tiên.',
    fun: 'Em bé mới sinh ngủ khoảng 16 tiếng mỗi ngày, nhiều hơn {anhChi} rất nhiều!',
    todo: '{AnhChi} nghĩ xem khi {em} về nhà, {anhChi} sẽ khoe với {em} món đồ chơi nào.',
    food: {
      items: [['🐟', 'cá'], ['🥚', 'trứng gà'], ['🥬', 'rau xanh']],
      why: 'Dòng sữa đầu tiên mẹ dành cho {em} cũng được làm từ những món mẹ ăn. Mẹ ăn đủ chất để có sữa thơm cho {em}.',
      tip: 'chất đạm và omega-3, chuẩn bị cho sữa mẹ',
    },
  },
  {
    w: 40, cm: 51, g: 3500, size: ['🍉', 'quả dưa hấu to'], wcmp: 'bằng một quả dưa hấu to', mark: { icon: '👶', title: 'Ngày dự sinh' },
    can: 'Hôm nay là ngày dự sinh của {em}! {Em} có thể chào đời hôm nay hoặc vài ngày nữa.',
    fun: 'Chỉ khoảng 4 trong 100 em bé chào đời đúng ngày dự sinh thôi.',
    todo: '{AnhChi} ôm mẹ thật chặt và nói: "Mẹ ơi, cả nhà chờ em nhé!"',
    food: {
      items: [['💧', 'nước lọc'], ['🍌', 'quả chuối'], ['🍲', 'canh rau']],
      why: 'Ngày gặp {em} sắp tới rồi. Mẹ uống đủ nước và ăn những món nhẹ nhàng, dễ tiêu.',
      tip: 'uống đủ nước, món nhẹ, dễ tiêu',
    },
  },
  {
    w: 41, lenText: '', size: ['🎁', 'một món quà sắp mở'],
    can: '{Em} vẫn đang chuẩn bị thật kỹ, sắp gặp {em} rồi!',
    fun: 'Nhiều em bé thích ở trong bụng mẹ thêm vài ngày cho ấm.',
    todo: '{AnhChi} chơi trò đoán ngày {em} ra cùng bố mẹ nhé.',
    food: {
      items: [['🍲', 'canh rau'], ['🍊', 'quả cam'], ['🍚', 'cơm nóng']],
      why: 'Mẹ vẫn ăn ngon, ngủ ngon để chờ {em}. Cả nhà cùng ăn cơm thật vui với mẹ nhé.',
      tip: 'ăn uống đều đặn, nghỉ ngơi đủ',
    },
  },
  {
    w: 42, lenText: '', size: ['🎁', 'một món quà sắp mở'],
    can: 'Sắp gặp {em} rồi! {Em} sẽ chào đời rất sớm thôi.',
    fun: 'Cả nhà đã sẵn sàng, chỉ chờ {em} gõ cửa.',
    todo: '{AnhChi} chuẩn bị một cái ôm thật to để đón {em} nhé.',
    food: {
      items: [['🍌', 'quả chuối'], ['🥛', 'sữa'], ['🍚', 'cơm nóng']],
      why: 'Mẹ cần thật nhiều sức để đón {em}. {AnhChi} mời mẹ ăn thêm một quả chuối nhé!',
      tip: 'năng lượng, ăn uống đều đặn',
    },
  },
];

/** Nội dung tuần `w` (2 = Ngày đầu tiên). */
export function weekData(w) {
  if (w <= 2) return START;
  return WEEKS.find((x) => x.w === w) || WEEKS[WEEKS.length - 1];
}

/** Mốc sinh nhật của con (mục 3.3 tài liệu yêu cầu). */
export const BIRTHDAY = {
  icon: '🎂',
  title: 'Sinh nhật {anhChi}',
  greet: 'Chúc mừng sinh nhật {anhChi}!',
  wish: '{Em} ở trong bụng mẹ cũng nghe cả nhà hát mừng sinh nhật {anhChi} đó! Năm sau {em} sẽ ngồi cạnh {anhChi} thổi nến nhé.',
  wishEarly: '{Em} đang lớn từng ngày trong bụng mẹ để mừng sinh nhật {anhChi}. Năm sau {em} sẽ ngồi cạnh {anhChi} thổi nến nhé.',
  gift: 'Món quà nhỏ từ {em}: hôm nay {em} nghe rất rõ giọng {anhChi} đó.',
  giftEarly: 'Món quà nhỏ từ {em}: {em} đang chờ để được gặp {anhChi}.',
  todo: '{AnhChi} kể cho {em} nghe hôm nay {anhChi} được quà gì và đã ăn bánh gì nhé!',
  teaser: 'Đến đúng ngày sinh nhật mới mở được món quà nhỏ từ {em} nhé!',
};

/** Tuần từ đó em nghe được âm thanh (dùng cho lời chúc sinh nhật). */
export const HEARING_WEEK = 18;

/** Mốc em chào đời. */
export const BORN = {
  icon: '🎉',
  title: '{Em} chào đời',
  can: 'Chào mừng {em} về nhà! Từ hôm nay {anhChi} chính thức làm {anhChi} rồi.',
  fun: 'Hành trình trong bụng mẹ đã xong, hành trình lớn lên cùng {anhChi} bắt đầu!',
  todo: '{AnhChi} nhẹ nhàng chạm vào bàn tay nhỏ xíu của {em} nhé.',
};

/** Ngày lễ gắn vào thẻ tuần (sửa được). Tết theo âm lịch ghi ngày dương cụ thể. */
export const HOLIDAYS = {
  recurring: [
    { md: '10-20', icon: '🌸', title: 'Ngày Phụ nữ Việt Nam 20/10' },
    { md: '12-25', icon: '🎄', title: 'Giáng sinh đầu tiên {em} ở cùng cả nhà' },
    { md: '01-01', icon: '🎆', title: 'Năm mới đầu tiên của {em}' },
    { md: '03-08', icon: '💐', title: 'Ngày 8/3: {anhChi} tặng mẹ một bông hoa nhé' },
    { md: '06-01', icon: '🎈', title: 'Tết Thiếu nhi 1/6' },
  ],
  fixed: [
    { date: '2026-02-17', icon: '🧧', title: 'Tết đầu tiên của {em}' },
    { date: '2027-02-06', icon: '🧧', title: 'Tết đầu tiên của {em}' },
    { date: '2028-01-26', icon: '🧧', title: 'Tết đầu tiên của {em}' },
  ],
};

/** Ba giai đoạn (tên cho bé, không dùng chữ "tam cá nguyệt"). */
export const PHASES = {
  1: { icon: '🌱', title: 'Em bé tí hon', sub: 'Tuần 2 – 13' },
  2: { icon: '🌿', title: 'Em lớn vù vù', sub: 'Tuần 14 – 27' },
  3: { icon: '🌳', title: 'Em chuẩn bị chào đời', sub: 'Tuần 28 – ngày gặp em' },
};

export const AVERAGE_NOTE = 'Số đo trung bình, mỗi em bé lớn mỗi khác.';
export const FOOD_NOTE = 'Gợi ý chung để tham khảo: trứng, thịt, cá, tôm luôn nấu chín kỹ. Mẹ ăn theo lời khuyên của bác sĩ.';
export const GRAM_NOTE = 'Gam là đơn vị nhỏ hơn ki-lô-gam. 1000 g = 1 kg.';
