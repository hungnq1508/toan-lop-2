/**
 * Trang "Hành trình của em" – NỘI DUNG các mốc ngày (bản 1.2.0, chỉ là dữ liệu, sửa chữ không cần sửa logic).
 *
 * Giữa hai mốc tuần có 6 món quà nhỏ, mỗi ngày một kiểu cố định (DAY_KINDS).
 * Mỗi tuần một mảng 6 phần tử, theo thứ tự ngày 1 → 6 của tuần thai:
 *   1 look     một chi tiết nhỏ về em
 *   2 make     việc vui khoảng 5 phút, đồ có sẵn trong nhà
 *   3 whisper  lời em nhắn (chưa chọn anh/chị thì {anhChi} đọc là "anh chị")
 *   4 guess    [câu đố, đáp án]
 *   5 animal   em bé của một loài vật
 *   6 teaser   gợi ý "em to bằng…" của tuần sau (không nói đáp án; đáp án lấy từ weeks.js).
 *              Đổi `size` trong weeks.js thì sửa luôn câu gợi ý của tuần trước đó.
 *
 * Quy tắc: mỗi câu chuyện tối đa 2 câu, 35 chữ; không ghi số đo; từ ngữ an toàn như weeks.js.
 * Kiến thức tham khảo: MedlinePlus, KidsHealth, HealthyChildren (em bé); San Diego Zoo,
 * National Geographic, Polar Bears International, các trang khuyến nông đại học (loài vật).
 */

export const FIRST_DAY_WEEK = 11; // tuần đầu tiên có mốc ngày

export const DAY_KINDS = {
  1: { id: 'look', icon: '🔍', title: 'Nhìn {em} thật gần' },
  2: { id: 'make', icon: '🎨', title: 'Cùng làm với {em}' },
  3: { id: 'whisper', icon: '💬', title: '{Em} thì thầm' },
  4: { id: 'guess', icon: '🤔', title: 'Đoán xem' },
  5: { id: 'animal', icon: '🐘', title: 'Em bé muôn loài' },
  6: { id: 'teaser', icon: '🎀', title: 'Hé lộ ngày mai' },
};

export const DAYS = {
  11: [
    'Các ngón tay, ngón chân của {em} đã tách rời nhau rồi. Không còn dính như chân vịt nữa!',
    '{AnhChi} nằm xuống, xoay đầu sang trái, sang phải rồi đạp chân thật nhẹ. {Em} cũng đang tập đúng như vậy.',
    '{Em} đang tập thể dục nè! Mai mốt {em} đá bóng với {anhChi} nhé.',
    ['Em bé mới sinh thích nhìn gì nhất?', 'Khuôn mặt của mọi người! Vì vậy {anhChi} nhớ cười thật tươi với {em} nhé.'],
    'Rái cá biển mẹ bơi ngửa và đặt con nằm trên bụng mình. Bụng mẹ thành chiếc giường nổi trên mặt nước!',
    'Ngày mai {em} to bằng một loại quả nhỏ, vị rất chua, hay vắt lấy nước pha với đường. Quả gì nhỉ?',
  ],
  12: [
    'Khi có gì chạm vào lòng bàn tay, các ngón tay của {em} biết khép lại. {Em} đang tập nắm đó!',
    '{AnhChi} đặt nắm tay lên giấy rồi vẽ viền xung quanh. Vẽ thêm một nắm tay tí hon bên cạnh cho {em} nhé.',
    'Nhà của {em} ấm lắm! {Em} đang tập nắm tay, để sau này nắm tay {anhChi} đi chơi.',
    ['Ở trong bụng mẹ, {em} có cần mặc áo ấm không?', 'Không cần! Trong bụng mẹ lúc nào cũng ấm.'],
    'Voi con ở trong bụng mẹ gần 2 năm mới chào đời. Anh chị của voi con phải chờ lâu thật lâu!',
    'Ngày mai {em} to bằng một loại quả có lông tơ mềm, ở giữa có một hạt to. {AnhChi} đoán quả gì nào?',
  ],
  13: [
    '{Em} biết nuốt từng ngụm nước nhỏ xíu trong bể nước ấm của mình. Đó là cách {em} tập uống.',
    '{AnhChi} lấy gối và chăn xếp thành một cái tổ thật êm. Cuộn tròn trong đó xem có giống nhà của {em} không nhé.',
    '{Em} tí hon thôi, nhưng {em} lớn nhanh lắm. {AnhChi} nhớ chờ {em} nha!',
    ['Em bé mới sinh có mấy cái răng nhìn thấy được?', 'Thường là chưa có cái nào! Răng vẫn còn trốn trong lợi.'],
    'Gấu trúc mẹ rất to, nhưng gấu trúc con mới sinh chỉ nhỏ như một thỏi bơ. Lúc đó nó gần như chưa có lông.',
    'Ngày mai {em} to bằng một loại quả tròn, có nhiều múi, vắt ra nước uống rất ngon. Quả gì nhỉ?',
  ],
  14: [
    'Cổ của {em} dài ra nên {em} ngẩng đầu lên được rồi. Trước đây cằm của {em} cứ tựa vào ngực.',
    '{AnhChi} đứng trước gương, làm mặt vui, mặt buồn, mặt ngạc nhiên. {Em} cũng đang tập cử động khuôn mặt đó!',
    '{Em} vừa chu môi một cái. {Em} đang tập thơm má {anhChi} đấy!',
    ['Em bé mới sinh đã biết đi chưa?', 'Chưa đâu! Khoảng một năm sau em bé mới tập những bước đầu tiên.'],
    'Chim cánh cụt hoàng đế bố giữ quả trứng trên bàn chân mình suốt khoảng hai tháng. Bố đứng giữa trời tuyết để trứng luôn ấm.',
    'Ngày mai {em} to bằng một loại quả giòn, vỏ đỏ hoặc xanh. Nàng Bạch Tuyết từng cắn quả này đó!',
  ],
  15: [
    'Trên lưỡi của {em} đã có những chấm nhỏ xíu để nếm vị. Sau này {em} sẽ biết đâu là ngọt, đâu là chua.',
    '{AnhChi} nhắm mắt lại, nhờ bố mẹ đưa cho một món quen thuộc để nếm. Đoán xem đó là món gì nhé.',
    '{Em} thấy có ánh sáng lấp ló. Có phải {anhChi} đang cười không?',
    ['Vì sao em bé hay mút tay?', 'Vì mút tay rất dễ chịu. Đó cũng là cách em bé tập bú.'],
    'Cá ngựa bố có một chiếc túi ở bụng để giữ trứng. Đến ngày, chính bố đưa các con chào đời!',
    'Ngày mai {em} to bằng một loại quả vỏ xanh, ruột béo mềm, hay xay sinh tố. {AnhChi} đoán ra chưa?',
  ],
  16: [
    'Hai mí mắt của {em} vẫn nhắm, nhưng đôi mắt bên trong đã biết đưa qua đưa lại.',
    '{AnhChi} nằm xuống, vươn vai thật dài rồi co người lại thật nhỏ. Làm ba lần giống như {em} đang tập nhé.',
    '{Em} vừa duỗi chân một cái thật dài! Mai mốt {anhChi} chạy đua với {em} nhé.',
    ['Ai có nhiều cái xương hơn: em bé hay người lớn?', 'Em bé! Khi lớn lên, nhiều xương nhỏ dính lại thành xương to.'],
    'Hươu cao cổ con vừa chào đời đã cao bằng một người lớn. Chỉ khoảng một giờ sau là nó đứng dậy được rồi.',
    'Ngày mai {em} to bằng một loại quả thắt ở trên, phình ở dưới, ăn mát và nhiều nước. Quả gì nhỉ?',
  ],
  17: [
    'Có một sợi dây mềm nối bụng {em} với mẹ. Thức ăn mẹ ăn theo sợi dây đó đến nuôi {em} lớn.',
    '{AnhChi} lấy một sợi dây hoặc sợi len, buộc hai món đồ chơi lại với nhau. Đó là {em} và mẹ đó!',
    '{Em} được mẹ ôm cả ngày luôn. Hôm nay {anhChi} ôm mẹ thay {em} một cái nhé.',
    ['Trên bụng {anhChi} còn dấu của sợi dây từng nối với mẹ. Đó là gì?', 'Là cái rốn! Ngày xưa {anhChi} cũng có một sợi dây như {em}.'],
    'Cá heo con chào đời ngay dưới nước, đuôi ra trước. Mẹ đưa con lên mặt nước để hít hơi thở đầu tiên.',
    'Ngày mai {em} to bằng một loại quả có vỏ bóng, trong ruột rỗng, có màu xanh, đỏ hoặc vàng. {AnhChi} đoán xem!',
  ],
  18: [
    'Hai tai của {em} đã nằm đúng chỗ ở hai bên đầu. Hai cái tai bé xíu đó sắp nghe được thật nhiều điều.',
    '{AnhChi} lấy hai tay bịt nhẹ hai tai rồi nói một câu. Tiếng nghe ù ù, gần giống tiếng {em} nghe từ bên ngoài đó.',
    'Suỵt, {em} nghe thấy gì đó! Có phải {anhChi} vừa hát không?',
    ['Trong bụng mẹ, {em} hay nghe thấy tiếng gì nhất?', 'Tiếng tim mẹ đập thình thịch. Cả tiếng bụng mẹ kêu ọc ọc nữa!'],
    'Rùa biển con nở ra dưới cát. Các anh chị em cùng nhau đào cát chui lên, rồi bò ra biển.',
    'Ngày mai {em} to bằng một loại quả vàng thơm, ăn ngọt lịm, ở giữa có hạt to dẹt. Quả gì nào?',
  ],
  19: [
    '{Em} hay đưa tay sờ quanh ngôi nhà của mình. Đó là cách {em} khám phá khi mắt còn nhắm.',
    '{AnhChi} nhắm mắt, sờ ba đồ vật trong phòng rồi gọi tên. {Em} cũng đang khám phá bằng tay như vậy.',
    'Nhà của {em} có bể bơi riêng nhé! {Em} bơi cả ngày mà không chán.',
    ['Em bé mới sinh khóc có nước mắt không?', 'Thường là chưa có! Phải vài tuần sau mới thấy nước mắt.'],
    'Mèo con mới sinh nhắm tịt mắt. Khoảng một đến hai tuần sau, mèo con mới mở mắt nhìn mẹ.',
    'Ngày mai {em} dài bằng một loại quả cong cong màu vàng mà khỉ rất thích. {AnhChi} biết rồi phải không?',
  ],
  20: [
    'Nhà của {em} vẫn còn rộng, nên {em} xoay vòng và lộn nhào thoải mái. Có khi một ngày {em} đổi chỗ nằm nhiều lần.',
    '{AnhChi} vẽ một con đường dài rồi vẽ {em} đứng ở chính giữa. Cuối đường là cả nhà đang chờ.',
    '{Em} đi được nửa đường rồi! {AnhChi} vẫy tay ở vạch đích cho {em} thấy nha.',
    ['Trong bụng mẹ, {em} có đi tè không?', 'Có chứ! Nhưng bể nước của {em} luôn được làm mới nên vẫn sạch.'],
    'Chó con mới sinh chưa nhìn và chưa nghe được. Nó tìm mẹ bằng mũi và nằm sát mẹ cho ấm.',
    'Ngày mai {em} dài bằng một loại củ màu cam, thỏ rất thích gặm. {AnhChi} đoán củ gì nào?',
  ],
  21: [
    'Chân của {em} dài ra, giờ đã cân đối với tay. Nhìn {em} ngày càng giống một em bé xinh xắn.',
    '{AnhChi} để tay lên bụng mình rồi cười thật to để thấy bụng rung rung. Mẹ cười thì {em} cũng được rung như vậy.',
    'Hôm nay mẹ ăn gì mà thơm thế! {Em} cũng được nếm ké một chút đó.',
    ['Vừa chào đời, em bé có nhận ra giọng mẹ không?', 'Có! Em bé đã nghe giọng mẹ từ khi còn trong bụng rồi.'],
    'Gà con nằm trong trứng khoảng 21 ngày. Trước khi nở, gà con đã kêu chiếp chiếp từ bên trong vỏ.',
    'Ngày mai {em} dài bằng một loại quả màu xanh, giòn mát, mẹ hay thái lát để chấm muối. Quả gì nhỉ?',
  ],
  22: [
    'Da của {em} lúc này còn mỏng và nhăn nheo như quả nho khô. Rồi {em} sẽ béo lên, da căng mịn dần.',
    '{AnhChi} vẽ một khuôn mặt em bé, nhớ vẽ lông mày thật nhạt. Đặt cho bức tranh một cái tên nhé.',
    '{Em} vừa sờ thấy mũi của mình. Không biết mũi {em} có giống mũi {anhChi} không nhỉ?',
    ['Em bé mới sinh có nhìn xa được không?', 'Chưa! Em bé nhìn rõ nhất khi mình ở thật gần, như lúc đang được bế.'],
    'Vịt con vừa nở đã biết lạch bạch đi theo mẹ. Cả đàn xếp thành một hàng dài rất ngộ.',
    'Ngày mai {em} dài bằng một món có nhiều hạt vàng xếp thành hàng, luộc hay nướng đều ngon. Món gì nào?',
  ],
  23: [
    'Có lúc đôi mắt của {em} chuyển động rất nhanh dù vẫn đang nhắm. Mắt {anhChi} cũng vậy khi ngủ mơ đó!',
    '{AnhChi} nghĩ ra một câu chào riêng, chỉ dành cho {em}. Viết câu đó ra giấy và dán ở góc học tập nhé.',
    '{Em} nhớ giọng {anhChi} rồi. {AnhChi} nói câu nào {em} cũng lắng nghe.',
    ['{AnhChi} hát một bài nhiều lần cho {em}, sau này {em} có thấy quen không?', 'Có thể lắm! Nhiều em bé mới sinh nhận ra giai điệu đã nghe trong bụng mẹ.'],
    'Ếch con lúc nhỏ là nòng nọc, có đuôi và bơi như cá. Lớn lên mọc chân, rồi đuôi biến mất.',
    'Ngày mai {em} to bằng một loại rau trông như cái cây nhỏ, tán lá xoăn màu xanh. Rau gì nhỉ?',
  ],
  24: [
    'Khi mẹ đi lại, {em} được đung đưa như nằm võng. Đến lúc mẹ nằm nghỉ, có khi {em} lại thức dậy đạp.',
    '{AnhChi} đặt bàn chân lên giấy và vẽ viền xung quanh. Vẽ thêm một bàn chân nhỏ xíu đi bên cạnh nhé.',
    '{Em} đang nằm võng nè. Mẹ bước một bước là {em} đung đưa một cái!',
    ['Mấy tháng đầu tiên, em bé ăn gì?', 'Chỉ sữa thôi! Cháo và trái cây phải chờ em bé lớn thêm vài tháng.'],
    'Bướm con lúc đầu là một chú sâu ăn lá. Sâu ngủ trong kén, rồi chui ra thành bướm có cánh.',
    'Ngày mai {em} nặng bằng một loại củ to nằm dưới đất, nướng lên thơm lừng, ăn vừa bùi vừa ngọt. Củ gì nào?',
  ],
  25: [
    'Hai bàn tay của {em} bận rộn lắm: nắm vào, mở ra, rồi lại nắm vào.',
    '{AnhChi} vẽ {em} với ba kiểu tóc khác nhau: xoăn, thẳng và dựng đứng. Cả nhà chọn kiểu vui nhất nhé.',
    'Đoán xem tóc {em} giống ai? {Em} giữ bí mật tới ngày gặp {anhChi} nha.',
    ['Đầu gối của em bé mới sinh mềm hay cứng?', 'Khá mềm! Chỗ đó lúc đầu mềm như vành tai mình, lớn lên mới cứng dần.'],
    'Cá voi xanh con vừa chào đời đã dài hơn một chiếc ô tô. Đó là em bé to nhất thế giới!',
    'Ngày mai {em} to bằng một loại quả vỏ cứng, bên trong có nước ngọt mát và cùi trắng. Quả gì nhỉ?',
  ],
  26: [
    '{Em} nghe rõ hơn trước nhiều. Khi nghe tiếng quen, có lúc tim {em} đập nhanh hơn hoặc chậm lại.',
    '{AnhChi} đi tìm năm thứ có màu hồng cam trong nhà. Đó là màu ánh sáng mà {em} nhìn thấy.',
    '{Em} sắp mở mắt rồi. Người {em} muốn nhìn thấy có cả {anhChi} đó!',
    ['Chưa nhìn thấy {anhChi}, vậy {em} biết {anhChi} bằng cách nào?', 'Bằng tai! {Em} nghe giọng {anhChi} nhiều lần nên thấy quen.'],
    'Ngựa con mới sinh chân dài lêu nghêu. Vậy mà chỉ sau vài giờ, nó đã đứng và đi theo mẹ.',
    'Ngày mai {em} to bằng một loại quả tròn, vỏ có vân như tấm lưới, ruột thơm và ngọt. Quả gì nào?',
  ],
  27: [
    'Lưng của {em} có nhiều xương nhỏ xếp thành một hàng dài. Nhờ vậy {em} cuộn tròn được như con tôm.',
    '{AnhChi} kể cho mẹ nghe giấc mơ vui nhất của mình. Rồi vẽ xem {em} có thể đang mơ thấy gì.',
    'Tối qua {em} mơ được chơi trốn tìm với {anhChi}. Vui lắm luôn!',
    ['Em bé mới sinh đã biết cười chưa?', 'Có lúc em bé mỉm cười khi ngủ. Khoảng hai tháng sau, em bé sẽ cười với {anhChi}!'],
    'Thỏ mẹ nhổ lông mềm trên người mình để lót tổ. Thỏ con mới sinh chưa có lông nên cần tổ thật ấm.',
    'Ngày mai {em} to bằng một loại quả dài, vỏ tím bóng, đội một chiếc mũ xanh. {AnhChi} đoán xem!',
  ],
  28: [
    '{Em} đã có lông mi rồi. Mỗi lần {em} chớp mắt, hai hàng lông mi nhỏ xíu lại chạm vào nhau.',
    '{AnhChi} nhắm mắt lại, quay mặt về phía cửa sổ rồi quay đi. Có nhận ra lúc nào sáng hơn không?',
    '{Em} nghe thấy tiếng {anhChi} cười rồi! Kể cho {em} thêm một chuyện vui nữa nhé.',
    ['Trong bụng mẹ, {em} ngủ nhiều hơn hay thức nhiều hơn?', 'Ngủ nhiều hơn! {Em} ngủ gần như cả ngày.'],
    'Chuột túi con mới sinh chỉ nhỏ như hạt đậu. Nó bò vào túi của mẹ và ở trong đó nhiều tháng để lớn lên.',
    'Ngày mai {em} vẫn được so với loại quả của tuần này, nhưng một quả không đủ. {AnhChi} đoán cần mấy quả?',
  ],
  29: [
    'Dưới da của {em} có thêm lớp mỡ mềm. Người {em} bớt nhăn và tròn trịa hơn rồi.',
    '{AnhChi} úp bàn tay lên bụng mẹ, gõ thật nhẹ như gõ cửa. Chờ xem {em} có trả lời bằng một cái đạp không nhé.',
    'Cộc cộc! {Em} vừa gõ cửa đó, {anhChi} có nghe thấy không?',
    ['Khi {em} bị nấc, có cần uống nước như mình không?', 'Không cần! {Em} nấc một lúc rồi tự hết.'],
    'Sóc con sinh ra chưa có lông và nhắm tịt mắt. Sóc mẹ làm tổ trên cây bằng lá và cành nhỏ cho con.',
    'Ngày mai {em} to bằng một loại rau tròn như quả bóng, có nhiều lớp lá ôm lấy nhau. Rau gì nhỉ?',
  ],
  30: [
    'Lớp lông tơ trên người {em} bắt đầu rụng dần. {Em} có lớp mỡ giữ ấm rồi nên không cần nhiều lông nữa.',
    '{AnhChi} vò nhẹ một tờ giấy rồi mở ra xem. Những nếp gấp đó giống bộ não đang lớn của {em} đó!',
    '{Em} học được nhiều điều lắm. Điều {em} thích nhất là giọng của {anhChi}.',
    ['Khoảng mấy tuổi em bé nói được từ đầu tiên?', 'Khoảng một tuổi! {AnhChi} nói chuyện nhiều với {em} thì {em} học nói càng vui.'],
    'Cú mèo con có cái đầu rất nặng. Vì vậy nó hay nằm sấp ngủ, trông như một cục bông!',
    'Ngày mai {em} to bằng một loại quả có nhiều mắt và đội vương miện lá nhọn. Quả gì nào?',
  ],
  31: [
    'Khi {em} ngủ, có lúc {em} nằm thật im, có lúc lại khẽ khua tay. Giống hệt {anhChi} lúc ngủ say!',
    '{AnhChi} gõ nhịp một bài hát lên mặt bàn. Nhờ bố mẹ đoán xem đó là bài gì nhé.',
    '{Em} thuộc bài hát của {anhChi} rồi đó. Hát lại cho {em} nghe nữa nha!',
    ['Em bé chưa biết nói thì gọi mọi người bằng cách nào?', 'Bằng tiếng khóc! Khi đói, buồn ngủ hay muốn được bế, em bé đều khóc.'],
    'Gấu trắng con chào đời trong hang tuyết, chỉ nhỏ bằng một con chuột lang. Đến mùa xuân, gấu con mới ra ngoài chơi.',
    'Ngày mai {em} nặng bằng hai quả giống nhau, vỏ cứng, bổ ra có nước để uống. Hai quả gì nhỉ?',
  ],
  32: [
    'Giữa mắt {em} có một chấm đen, trời tối thì to ra, trời sáng thì nhỏ lại. Mắt {anhChi} cũng vậy đó!',
    '{AnhChi} soi gương ở chỗ tối rồi ra chỗ sáng. Nhìn xem chấm đen giữa mắt mình thay đổi thế nào nhé.',
    'Phù, phù, {em} đang tập thở nè! Hôm nào {anhChi} dạy {em} thổi bong bóng nhé.',
    ['Vì sao em bé mới sinh hay nắm chặt hai tay?', 'Vì em bé quen nằm cuộn tròn trong bụng mẹ. Vài tháng sau bàn tay sẽ mở ra nhiều hơn.'],
    'Khỉ con ôm chặt bụng mẹ khi mẹ leo trèo. Lớn hơn một chút, khỉ con được cưỡi trên lưng mẹ.',
    'Ngày mai {em} to bằng một loại quả vỏ xanh, ruột đỏ, nhiều hạt đen, mùa hè ai cũng thích. Quả gì nào?',
  ],
  33: [
    'Nhà của {em} bắt đầu chật, nên {em} hay co đầu gối sát vào ngực. Nằm như vậy ấm và gọn lắm.',
    '{AnhChi} ngồi bó gối, cằm chạm đầu gối trong lúc đếm đến mười. Đó là kiểu nằm {em} thích nhất.',
    '{Em} cuộn tròn như cuộn len rồi. Ra ngoài {em} sẽ duỗi chân thật dài bên cạnh {anhChi}!',
    ['Em bé mới sinh có tự giữ đầu thẳng được không?', 'Chưa! Cổ em bé còn yếu, nên người lớn luôn đỡ đầu khi bế.'],
    'Mỗi con hổ có những vằn khác nhau, không con nào giống con nào. Giống như dấu vân tay của {anhChi} và {em} vậy!',
    'Ngày mai {em} nặng bằng hai chai của một thứ ngày nào mình cũng uống, không màu, không vị. Thứ gì nhỉ?',
  ],
  34: [
    'Móng tay của {em} đã dài tới đầu ngón tay. Sau khi chào đời, {em} sẽ cần được cắt móng đó!',
    '{AnhChi} gấp một chiếc áo hoặc chiếc khăn thật gọn. Đây là việc rất hay để sau này giúp mẹ xếp đồ cho {em}.',
    'Má {em} tròn lắm rồi. {Em} để dành cho {anhChi} thơm đó!',
    ['Mỗi ngày em bé mới sinh bú ba bữa như mình hay nhiều hơn?', 'Nhiều hơn nhiều! Khoảng 8 đến 12 lần, cả ban đêm nữa.'],
    'Lạc đà con mới sinh chưa có bướu to trên lưng. Khi lớn lên và biết ăn cỏ, bướu mới đầy dần.',
    'Ngày mai {em} nặng bằng hai quả tròn, vỏ có vân lưới, ruột thơm ngọt. {AnhChi} nhớ quả gì không?',
  ],
  35: [
    'Tay chân của {em} bắt đầu mũm mĩm. Nhìn {em} giống một chiếc bánh bao nhỏ!',
    '{AnhChi} chui vào chăn, quấn kín người rồi thử vươn vai. {Em} đang vươn vai trong nhà chật như vậy đó.',
    'Nhà {em} chật quá rồi! {Em} sắp chuyển sang ở cùng {anhChi} đây.',
    ['Em bé mới sinh có biết lúc nào là ngày, lúc nào là đêm không?', 'Chưa biết! Vài tuần đầu em bé ngủ và thức cả ngày lẫn đêm.'],
    'Nhím con sinh ra với những chiếc gai nằm ẩn dưới da. Vài giờ sau, gai mới bắt đầu nhú ra.',
    'Ngày mai {em} nặng bằng ba quả vỏ cứng, có nước ngọt bên trong. {AnhChi} đoán ba quả gì nào?',
  ],
  36: [
    'Có bạn nhỏ chào đời với mái tóc dày, có bạn chỉ lơ thơ vài sợi. Tóc của {em} ra sao, chờ gặp mới biết!',
    '{AnhChi} vẽ một tấm biển nhỏ ghi: Phòng của em bé. Trang trí thêm ngôi sao, trái tim tuỳ thích nhé.',
    '{Em} lộn ngược rồi nè! Từ đây {em} nghe nhịp bước chân của mẹ rõ lắm.',
    ['Em bé mới sinh tắm ở bể to hay chậu nhỏ?', 'Chậu nhỏ thôi! Nước ấm vừa phải, và luôn có người lớn bế.'],
    'Hà mã con thường chào đời ở dưới nước. Nó còn biết bú mẹ ngay dưới nước nữa!',
    'Ngày mai {em} nặng bằng một loại quả mùa hè vỏ xanh ruột đỏ, to hơn quả lần trước. Quả gì nhỉ?',
  ],
  37: [
    '{Em} tập mút suốt nên má phúng phính. Mút giỏi thì sau này bú mẹ mới giỏi!',
    '{AnhChi} chọn một quyển truyện để đọc cho {em} trong tuần đầu tiên ở nhà. Đặt sẵn quyển đó ở đầu giường nhé.',
    '{Em} xếp hành lý xong rồi. Hành lý của {em} là một cái bụng tròn và hai cái má!',
    ['Chiếc áo đầu tiên của {em} to bằng áo {anhChi} hay áo gấu bông?', 'Gần bằng áo của gấu bông thôi! Nhỏ xíu và rất mềm.'],
    'Dơi mẹ nhận ra con mình nhờ tiếng kêu. Cả đàn dơi con cùng kêu mà mẹ vẫn biết đâu là con mình!',
    'Ngày mai {em} nặng bằng ba chai của một thứ trong veo, uống vào hết khát. {AnhChi} đoán ra chưa?',
  ],
  38: [
    'Lớp lông tơ trên người {em} gần như rụng hết rồi. Da của {em} bây giờ mềm và mịn.',
    '{AnhChi} đưa ngón tay cho bố mẹ nắm thật nhẹ. Sau này {em} cũng sẽ nắm ngón tay {anhChi} như vậy.',
    '{Em} đang nghĩ xem gặp {anhChi} thì nói gì. Chắc {em} sẽ nói: Oa oa!',
    ['{Em} sẽ giống ai nhất: bố, mẹ hay {anhChi}?', 'Có thể mỗi người một chút! Gặp {em} rồi cả nhà cùng tìm nhé.'],
    'Hải cẩu mẹ và hải cẩu con nhận ra giọng của nhau. Giữa bãi biển đông đúc, hai mẹ con gọi nhau là tìm thấy.',
    'Ngày mai {em} nặng bằng một món đồ {anhChi} đeo trên lưng khi đến trường. Món gì nào?',
  ],
  39: [
    'Nhà đã chật lắm rồi mà {em} vẫn cựa quậy mỗi ngày. Mẹ cảm thấy rõ từng cái đạp của {em}.',
    '{AnhChi} tập nói nhỏ như gió thoảng trong một phút. Khi {em} ngủ ở nhà, cả nhà sẽ nói chuyện như vậy.',
    '{Em} sắp được gặp {anhChi} rồi! {Em} hồi hộp quá nên đạp một cái.',
    ['Vừa chào đời, việc đầu tiên {em} làm là gì?', 'Hít một hơi thật sâu! Rồi thường là khóc oa oa thật to để chào cả nhà.'],
    'Cá sấu mẹ có hàm răng rất to, nhưng lại ngậm con thật nhẹ trong miệng. Mẹ đưa các con từ tổ xuống nước.',
    'Ngày mai là một ngày đặc biệt trên con đường của {em}! {Em} nặng bằng một quả vỏ xanh ruột đỏ thật to đó.',
  ],
  40: [
    '{Em} đang nằm thật gọn, chờ đến lúc gặp cả nhà. Mỗi em bé có một ngày riêng của mình.',
    '{AnhChi} cùng bố mẹ chụp một tấm ảnh với bụng mẹ. Sau này cho {em} xem ngày xưa {em} ở đâu nhé.',
    '{Em} nghe cả nhà nhắc tên {em} suốt. {Em} vui lắm, {anhChi} ơi!',
    ['{Em} sẽ chào đời buổi sáng, buổi trưa hay buổi tối?', 'Chưa ai biết cả! Cả nhà cùng đoán rồi ghi ra giấy nhé.'],
    'Gấu túi con sống trong túi của mẹ mấy tháng liền. Lớn hơn, nó leo lên lưng mẹ để mẹ cõng.',
    'Ngày mai cả nhà lại chờ {em} thêm một ngày vui nữa. {AnhChi} muốn kể cho {em} chuyện gì nào?',
  ],
  41: [
    'Trong bụng mẹ, {em} vẫn ngủ, vẫn cựa quậy và lắng nghe cả nhà. {Em} đang được mẹ ôm thật ấm.',
    '{AnhChi} làm một chuỗi vòng giấy nhiều màu để treo mừng {em}. Mỗi vòng là một lời chúc nhé.',
    'Chờ {em} một chút thôi nha. {Em} muốn thật xinh khi gặp {anhChi}!',
    ['Em bé mới sinh có biết hôm nay là thứ mấy không?', 'Không biết đâu! Ngày nào với em bé cũng là ngày để ôm và ngủ.'],
    'Sư tử con mới sinh có những đốm mờ trên lông. Lớn lên, các đốm nhạt dần đi.',
    'Ngày mai lại có một món quà nữa cho {anhChi}. Biết đâu món quà đó là {em}!',
  ],
  42: [
    '{Em} đã rất giống em bé mà cả nhà sắp được bế. Hai má tròn, mười ngón tay, mười ngón chân.',
    '{AnhChi} tập hát thật khẽ một bài ru. Bài này sẽ dành cho đêm đầu tiên {em} ở nhà.',
    '{Em} nghe tiếng {anhChi} gọi rồi. {Em} tới ngay đây!',
    ['Ai trong nhà đang mong gặp {em} nhất?', 'Câu này cả nhà cùng trả lời nhé! Chắc là ai cũng giơ tay.'],
    'Ngày xưa, người ta kể rằng chim cò ngậm chiếc khăn, mang em bé đến từng nhà. Một câu chuyện thật dễ thương!',
    'Sắp tới là món quà to nhất của cả hành trình. Món quà đó biết khóc oa oa!',
  ],
};

/**
 * Nội dung ngày thứ `d` (1–6) của tuần thai `week`, không có → null.
 * @returns {null | {d:number, kind:string, icon:string, title:string, text:string, answer:string|null}}
 */
export function dayData(week, d) {
  const raw = DAYS[week]?.[d - 1];
  const k = DAY_KINDS[d];
  if (!raw || !k) return null;
  const [text, answer] = Array.isArray(raw) ? raw : [raw, null];
  return { d, kind: k.id, icon: k.icon, title: k.title, text, answer };
}
