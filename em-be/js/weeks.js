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
};

export const WEEKS = [
  {
    w: 3, lenText: 'nhỏ xíu, mắt chưa nhìn thấy', size: ['✨', 'đầu cây kim'],
    can: '{Em} tách ra thành rất nhiều phần nhỏ xíu. {Em} đi tìm một chỗ ở thật ấm áp trong bụng mẹ.',
    fun: 'Chỗ ở của {em} giống như một ngôi nhà nhỏ có giường êm và lò sưởi ấm.',
    todo: '{AnhChi} vẽ một ngôi nhà thật đẹp tặng {em} nhé.',
  },
  {
    w: 4, mm: 1, size: ['', 'hạt cát'], lcmp: 'bằng hạt cát',
    can: '{Em} đã dọn vào ngôi nhà ấm áp trong bụng mẹ. Khoảng tuần này bố mẹ biết tin vui là có {em}!',
    fun: 'Lúc này {em} chỉ dài khoảng 1 mm, bằng một hạt cát thôi.',
    todo: '{AnhChi} hỏi bố mẹ xem hôm biết tin có {em}, bố mẹ vui thế nào nhé.',
  },
  {
    w: 5, mm: 2, size: ['', 'hạt vừng'], lcmp: 'bằng hạt vừng',
    can: 'Trái tim và bộ não của {em} bắt đầu được xây. {Em} lớn gấp đôi tuần trước rồi.',
    fun: '{Em} bây giờ bằng hạt vừng rắc trên bánh đó!',
    todo: '{AnhChi} tìm một hạt vừng trong bếp để xem {em} nhỏ cỡ nào nhé.',
  },
  {
    w: 6, mm: 5, size: ['🫘', 'hạt đậu'], mark: { icon: '💗', title: 'Tim {em} bắt đầu đập' },
    can: 'Trái tim nhỏ của {em} bắt đầu đập rồi! Tim {em} đập nhanh hơn tim {anhChi} nhiều.',
    fun: 'Bác sĩ có thể nhìn thấy tim {em} đập trên màn hình máy siêu âm.',
    todo: '{AnhChi} đặt tay lên ngực mình để nghe tim mình đập nhé.',
  },
  {
    w: 7, cm: 1, gLess: true, size: ['🥜', 'hạt lạc'], wcmp: 'nhẹ hơn một chiếc kẹp giấy',
    can: 'Hai mầm tay và hai mầm chân của {em} nhú ra như mái chèo nhỏ. {Em} còn có một cái đuôi bé xíu, rồi nó sẽ biến mất.',
    fun: 'Đầu của {em} to gần bằng nửa người {em} đó!',
    todo: '{AnhChi} so thử một hạt lạc với ngón tay út của mình nhé.',
  },
  {
    w: 8, cm: 2, g: 1, size: ['🍇', 'quả nho'], wcmp: 'bằng một chiếc kẹp giấy',
    can: '{Em} bắt đầu cựa quậy, nhưng mẹ chưa cảm thấy đâu. Mắt, mũi, tai của {em} đang thành hình.',
    fun: '{Em} cựa quậy mà mẹ không biết, giống như con cá nhỏ bơi trong bể.',
    todo: '{AnhChi} kể cho {em} nghe hôm nay ở trường có gì vui nhé.',
  },
  {
    w: 9, cm: 2, g: 2, size: ['🍒', 'quả anh đào'], wcmp: 'bằng 2 chiếc kẹp giấy', mark: { icon: '🖐️', title: '{Em} có ngón tay' },
    can: '{Em} đã có ngón tay, ngón chân rồi. Các ngón còn dính vào nhau như chân vịt.',
    fun: 'Vài tuần nữa các ngón sẽ tách ra, đủ 10 ngón tay như {anhChi}.',
    todo: '{AnhChi} đếm 10 ngón tay của mình rồi kể cho {em} nghe nhé.',
  },
  {
    w: 10, cm: 3, g: 4, size: ['🍓', 'quả dâu tây'], wcmp: 'gần bằng một viên bi',
    can: '{Em} có thể co tay, co chân. Mầm răng sữa đã nằm sẵn trong lợi của {em}.',
    fun: 'Răng sữa của {em} chuẩn bị từ bây giờ, nhưng phải chờ sau khi chào đời mấy tháng mới mọc.',
    todo: '{AnhChi} đánh răng thật sạch để sau này dạy {em} đánh răng nhé.',
  },
  {
    w: 11, cm: 4, g: 7, size: ['🧄', 'củ tỏi'], wcmp: 'bằng một chiếc bút chì',
    can: '{Em} biết duỗi người, xoay đầu và đạp nhẹ.',
    fun: '{Em} cử động suốt ngày như đang tập thể dục, nhưng vẫn nhỏ quá nên mẹ chưa cảm thấy.',
    todo: '{AnhChi} tập vài động tác thể dục cùng {em} nhé.',
  },
  {
    w: 12, cm: 5, g: 14, size: ['🍋', 'quả chanh'], lcmp: 'bằng cục tẩy của {anhChi}', wcmp: 'bằng 3 viên bi',
    can: '{Em} biết nắm tay và mút ngón tay rồi. Móng tay của {em} bắt đầu mọc.',
    fun: 'Móng tay của {em} nhỏ xíu xiu, nhỏ hơn cả hạt gạo!',
    todo: '{AnhChi} hát một bài hát thật vui cho {em} nghe nhé.',
  },
  {
    w: 13, cm: 7, g: 23, size: ['🍑', 'quả đào'], wcmp: 'bằng một cục tẩy to', mark: { icon: '☝️', title: '{Em} có vân tay riêng' },
    can: '{Em} đã có vân tay riêng ở đầu ngón tay. Trên cả thế giới không ai có vân tay giống {em}.',
    fun: 'Vân tay của {anhChi} cũng có một không hai đó. Mỗi người một kiểu!',
    todo: '{AnhChi} chấm ngón tay vào màu nước rồi in lên giấy để xem vân tay của mình nhé.',
  },
  {
    w: 14, cm: 9, g: 43, size: ['🍊', 'quả cam'], wcmp: 'gần bằng một quả trứng gà',
    can: '{Em} biết nhăn mặt, nheo mắt và chu môi. Có khi {em} đang làm mặt xấu đó!',
    fun: 'Trên người {em} mọc một lớp lông tơ mềm mịn để giữ ấm.',
    todo: '{AnhChi} thi làm mặt xấu với {em} nhé, chắc chắn {anhChi} thắng!',
  },
  {
    w: 15, cm: 10, g: 70, size: ['🍎', 'quả táo'], lcmp: 'bằng nửa cái thước kẻ 20 cm', wcmp: 'bằng một quả trứng vịt',
    can: '{Em} cảm nhận được ánh sáng qua bụng mẹ. Khi có đèn sáng chiếu vào bụng mẹ, {em} có thể quay đi.',
    fun: 'Mắt của {em} vẫn nhắm, nhưng {em} vẫn biết khi nào sáng, khi nào tối.',
    todo: '{AnhChi} kể cho {em} nghe trời hôm nay nắng hay mưa nhé.',
  },
  {
    w: 16, cm: 12, g: 100, size: ['🥑', 'quả bơ'], wcmp: 'bằng một hộp sữa chua',
    can: 'Chân của {em} dài ra và khoẻ hơn, {em} đạp nhiều hơn. Khoảng tuần này bác sĩ có thể biết {em} là em trai hay em gái.',
    fun: '{Em} đã biết ngáp và vươn vai như vừa ngủ dậy.',
    todo: '{AnhChi} đoán xem {em} là em trai hay em gái, rồi chờ bố mẹ báo tin nhé.',
  },
  {
    w: 17, cm: 13, g: 140, size: ['🍐', 'quả lê'], wcmp: 'bằng một ổ bánh mì',
    can: '{Em} có lớp mỡ đầu tiên để giữ ấm. Xương của {em} cứng dần lên.',
    fun: 'Lớp mỡ của {em} giống như chiếc áo khoác mặc bên trong.',
    todo: '{AnhChi} chọn một chiếc áo thật xinh để sau này tặng {em} nhé.',
  },
  {
    w: 18, cm: 14, g: 190, size: ['🫑', 'quả ớt chuông'], wcmp: 'bằng một chiếc điện thoại', mark: { icon: '🎵', title: '{Em} nghe được âm thanh' },
    can: 'Tai của {em} bắt đầu nghe được âm thanh. {Em} nghe tiếng tim mẹ đập thình thịch.',
    fun: 'Tiếng nói bên ngoài đến tai {em} hơi nhỏ, giống như khi mình nghe tiếng nói dưới nước.',
    todo: '{AnhChi} ghé sát bụng mẹ và nói: "Em ơi, {anhChi} đây!"',
  },
  {
    w: 19, cm: 15, g: 240, size: ['🥭', 'quả xoài'], wcmp: 'bằng một cốc nước đầy',
    can: 'Da {em} được phủ một lớp kem trắng mềm để bảo vệ. {Em} ngủ và thức thường xuyên hơn.',
    fun: 'Lớp kem đó giống như kem dưỡng da, giúp da {em} không bị nhăn khi ở trong nước.',
    todo: '{AnhChi} giúp mẹ lấy một cốc nước nhé, mẹ và {em} sẽ rất vui.',
  },
  {
    w: 20, cm: 25, g: 300, size: ['🍌', 'quả chuối'], lcmp: 'dài hơn thước kẻ 20 cm', wcmp: 'gần bằng một lon nước ngọt',
    mark: { icon: '🏁', title: '{Em} đi được nửa đường' },
    can: 'Khoảng thời gian này mẹ bắt đầu thấy {em} đạp. {Em} đạp nhẹ như có con bướm vỗ cánh trong bụng mẹ.',
    fun: 'Hôm nay {em} đã đi được nửa đường rồi! Còn khoảng 20 tuần nữa là gặp nhau.',
    todo: '{AnhChi} đặt tay lên bụng mẹ và chờ xem {em} có đạp không nhé.',
    note: 'Từ tuần này, bác sĩ đo {em} từ đỉnh đầu đến gót chân, nên {em} "dài" hơn hẳn đó!',
  },
  {
    w: 21, cm: 27, g: 360, size: ['🥕', 'củ cà rốt'], wcmp: 'bằng một lon nước ngọt',
    can: '{Em} uống nước trong bể nước ấm của mình. Có lúc {em} bị nấc cụt làm bụng mẹ giật nhẹ.',
    fun: '{Em} đã biết nếm vị: mẹ ăn gì, {em} cũng được nếm một chút.',
    todo: '{AnhChi} cùng mẹ ăn một món rau quả thật ngon cho {em} nếm nhé.',
  },
  {
    w: 22, cm: 28, g: 430, size: ['🥒', 'quả dưa chuột to'], wcmp: 'bằng một quyển truyện dày',
    can: '{Em} đã có lông mày và lông mi. {Em} biết sờ mặt và nắm lấy chân mình.',
    fun: 'Lông mày của {em} lúc này màu trắng, chưa có màu đen đâu.',
    todo: '{AnhChi} đọc một quyển truyện thật hay cho {em} nghe nhé.',
  },
  {
    w: 23, cm: 29, g: 500, size: ['🌽', 'bắp ngô'], wcmp: 'bằng một chai nước nhỏ 500 ml',
    can: '{Em} bắt đầu nhận ra giọng của {anhChi} và bố mẹ. Nghe nhạc, {em} có thể cựa quậy theo.',
    fun: '{Em} thích nghe những giọng nói quen thuộc nhất, như giọng của {anhChi}.',
    todo: 'Ngày nào {anhChi} cũng chào {em} một câu, để {em} nhớ giọng {anhChi} nhé.',
  },
  {
    w: 24, cm: 30, g: 600, size: ['🥦', 'cây súp lơ xanh'], lcmp: 'dài hơn thước kẻ 20 cm của {anhChi} 10 cm', wcmp: 'bằng 6 hộp sữa chua',
    can: 'Bàn chân của {em} đã có vân chân. Phổi của {em} đang tập lớn để sau này thở.',
    fun: '{Em} đã dài hơn thước kẻ 20 cm của {anhChi} rồi!',
    todo: '{AnhChi} lấy thước kẻ đặt cạnh bụng mẹ để so với {em} nhé.',
  },
  {
    w: 25, cm: 35, g: 660, size: ['🍠', 'củ khoai lang to'], wcmp: 'bằng một quả bóng rổ',
    can: 'Tóc của {em} bắt đầu mọc. {Em} biết giật mình khi nghe tiếng động to.',
    fun: 'Chưa ai biết tóc {em} sẽ xoăn hay thẳng, dày hay mỏng. Thật hồi hộp!',
    todo: '{AnhChi} nói nhỏ nhẹ khi ở gần mẹ để {em} không giật mình nhé.',
  },
  {
    w: 26, cm: 36, g: 760, size: ['🥥', 'quả dừa nhỏ'], wcmp: 'bằng 3 cốc nước đầy', mark: { icon: '👀', title: '{Em} sắp mở mắt' },
    can: 'Khoảng tuần này đến tuần 28, {em} bắt đầu mở mắt. {Em} chớp mắt lần đầu tiên trong đời.',
    fun: 'Trong bụng mẹ hơi tối, nên {em} chỉ thấy ánh sáng mờ mờ màu hồng cam.',
    todo: '{AnhChi} cùng bố mẹ chiếu đèn pin nhẹ nhàng lên bụng mẹ, có khi {em} sẽ cựa quậy đó.',
  },
  {
    w: 27, cm: 37, g: 880, size: ['🍈', 'quả dưa lưới nhỏ'], wcmp: 'gần bằng một chai nước 1 lít',
    can: '{Em} ngủ và thức có giờ giấc. Khi ngủ, có thể {em} đang nằm mơ.',
    fun: 'Không ai biết {em} mơ thấy gì. Có khi {em} mơ thấy {anhChi} đó!',
    todo: 'Tối nay {anhChi} chúc {em} ngủ ngon trước khi đi ngủ nhé.',
  },
  {
    w: 28, cm: 38, g: 1000, size: ['🍆', 'quả cà tím to'], wcmp: 'bằng một chai nước 1 lít',
    can: '{Em} nặng khoảng 1 kg rồi! {Em} biết chớp mắt và quay đầu tìm ánh sáng.',
    fun: '1 lít nước nặng khoảng 1 kg, nên {em} bây giờ nặng bằng một chai nước 1 lít.',
    todo: '{AnhChi} thử bế một chai nước 1 lít xem {em} nặng cỡ nào nhé.',
  },
  {
    w: 29, cm: 39, g: 1200, size: ['🍆🍆', '2 quả cà tím to'], wcmp: 'nặng hơn chai nước 1 lít một chút',
    can: '{Em} đạp mạnh hơn, mẹ cảm thấy rõ hơn. Có khi nhìn thấy cả bụng mẹ động đậy.',
    fun: '{Em} có thể đạp mẹ cả lúc mẹ đang ngủ đó!',
    todo: '{AnhChi} cùng mẹ đếm xem tối nay {em} đạp mấy cái nhé.',
  },
  {
    w: 30, cm: 40, g: 1300, size: ['🥬', 'bắp cải'], wcmp: 'bằng một chú mèo con',
    can: '{Em} phân biệt được sáng và tối. Mắt {em} nhìn theo được ánh sáng.',
    fun: 'Bộ não của {em} đang lớn rất nhanh, càng ngày càng có nhiều nếp gấp.',
    todo: '{AnhChi} chọn một món đồ chơi của mình để dành tặng {em} nhé.',
  },
  {
    w: 31, cm: 41, g: 1500, size: ['🍍', 'quả dứa'], wcmp: 'bằng một chai nước to 1 lít rưỡi',
    can: '{Em} quay đầu sang hai bên được. {Em} còn biết bắt lấy chân mình.',
    fun: '{Em} có thể nhận ra bài hát mà {anhChi} hát nhiều lần.',
    todo: '{AnhChi} chọn một bài hát riêng và hát cho {em} nghe mỗi ngày nhé.',
  },
  {
    w: 32, cm: 42, g: 1700, size: ['🥥🥥', '2 quả dừa'], wcmp: 'gần bằng 2 chai nước 1 lít',
    can: '{Em} tập thở bằng cách hít nước ra vào, dù chưa cần thở. Móng chân của {em} đã mọc đủ.',
    fun: '{Em} tập thở trước để khi chào đời là thở ngay được, giỏi chưa!',
    todo: '{AnhChi} hít thật sâu rồi thở ra thật chậm cùng mẹ, giống {em} đang tập vậy.',
  },
  {
    w: 33, cm: 44, g: 1900, size: ['🍉', 'quả dưa hấu nhỏ'], wcmp: 'gần bằng 2 chai nước 1 lít',
    can: 'Xương của {em} cứng dần, chỉ có đầu là vẫn còn mềm. {Em} ngủ nhiều và lớn nhanh.',
    fun: 'Đầu {em} còn mềm một chút, nên khi bế em bé phải luôn đỡ đầu thật nhẹ.',
    todo: '{AnhChi} tập bế búp bê và đỡ đầu thật nhẹ, để sau này bế {em} nhé.',
  },
  {
    w: 34, cm: 45, g: 2100, size: ['💧💧', '2 chai nước 1 lít'], wcmp: 'bằng 2 chai nước 1 lít',
    can: '{Em} béo lên, má tròn hơn. Da {em} không còn nhăn nữa.',
    fun: 'Mỗi tuần bây giờ {em} nặng thêm khoảng bằng 2 hộp sữa chua.',
    todo: '{AnhChi} giúp mẹ xếp quần áo nhỏ xíu của {em} vào tủ nhé.',
  },
  {
    w: 35, cm: 46, g: 2400, size: ['🍈🍈', '2 quả dưa lưới'], wcmp: 'hơn 2 chai nước 1 lít',
    can: 'Ngôi nhà của {em} chật dần, {em} ít lộn nhào hơn. {Em} vẫn vươn vai và đạp mẹ.',
    fun: 'Giờ {em} giống như đang nằm trong một chiếc túi ngủ vừa khít.',
    todo: '{AnhChi} giúp mẹ nhặt đồ rơi dưới sàn nhé, vì bụng mẹ to rồi khó cúi.',
  },
  {
    w: 36, cm: 47, g: 2600, size: ['🥥🥥🥥', '3 quả dừa'], wcmp: 'bằng một chú cún con', mark: { icon: '🔄', title: '{Em} quay đầu xuống' },
    can: 'Khoảng tuần này {em} quay đầu xuống dưới để chuẩn bị ra. {Em} đang tập bú bằng cách mút tay.',
    fun: '{Em} lộn ngược như đang tập trồng cây chuối đó!',
    todo: '{AnhChi} cùng bố mẹ chuẩn bị túi đồ đi đón {em} nhé.',
  },
  {
    w: 37, cm: 49, g: 2900, size: ['🍉', 'quả dưa hấu'], wcmp: 'gần bằng 3 chai nước 1 lít', mark: { icon: '✅', title: '{Em} đủ tháng' },
    can: '{Em} đã đủ tháng rồi! Từ bây giờ {em} có thể chào đời bất cứ lúc nào.',
    fun: 'Không ai biết chính xác ngày {em} ra, kể cả bác sĩ. Cả nhà cùng chờ bất ngờ nhé!',
    todo: '{AnhChi} vẽ một tấm thiệp "Chào mừng em" để dán ở cửa phòng nhé.',
  },
  {
    w: 38, cm: 50, g: 3100, size: ['💧💧💧', '3 chai nước 1 lít'], wcmp: 'bằng 3 chai nước 1 lít',
    can: '{Em} đã sẵn sàng, chỉ chờ ngày gặp cả nhà. {Em} biết nắm thật chặt bàn tay.',
    fun: 'Khi chào đời, {em} sẽ nắm chặt ngón tay của ai đặt vào lòng bàn tay {em}.',
    todo: '{AnhChi} tập trước những câu đầu tiên sẽ nói với {em} khi gặp nhé.',
  },
  {
    w: 39, cm: 51, g: 3300, size: ['🎒', 'cặp sách đầy sách'], wcmp: 'bằng chiếc cặp sách đầy sách của {anhChi}',
    can: '{Em} vẫn lớn thêm từng ngày. Phổi của {em} đã sẵn sàng cho hơi thở đầu tiên.',
    fun: 'Em bé mới sinh ngủ khoảng 16 tiếng mỗi ngày, nhiều hơn {anhChi} rất nhiều!',
    todo: '{AnhChi} nghĩ xem khi {em} về nhà, {anhChi} sẽ khoe với {em} món đồ chơi nào.',
  },
  {
    w: 40, cm: 51, g: 3500, size: ['🍉', 'quả dưa hấu to'], wcmp: 'bằng một quả dưa hấu to', mark: { icon: '👶', title: 'Ngày dự sinh' },
    can: 'Hôm nay là ngày dự sinh của {em}! {Em} có thể chào đời hôm nay hoặc vài ngày nữa.',
    fun: 'Chỉ khoảng 4 trong 100 em bé chào đời đúng ngày dự sinh thôi.',
    todo: '{AnhChi} ôm mẹ thật chặt và nói: "Mẹ ơi, cả nhà chờ em nhé!"',
  },
  {
    w: 41, lenText: '', size: ['🎁', 'một món quà sắp mở'],
    can: '{Em} vẫn đang chuẩn bị thật kỹ, sắp gặp {em} rồi!',
    fun: 'Nhiều em bé thích ở trong bụng mẹ thêm vài ngày cho ấm.',
    todo: '{AnhChi} chơi trò đoán ngày {em} ra cùng bố mẹ nhé.',
  },
  {
    w: 42, lenText: '', size: ['🎁', 'một món quà sắp mở'],
    can: 'Sắp gặp {em} rồi! {Em} sẽ chào đời rất sớm thôi.',
    fun: 'Cả nhà đã sẵn sàng, chỉ chờ {em} gõ cửa.',
    todo: '{AnhChi} chuẩn bị một cái ôm thật to để đón {em} nhé.',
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
export const GRAM_NOTE = 'Gam là đơn vị nhỏ hơn ki-lô-gam. 1000 g = 1 kg.';
