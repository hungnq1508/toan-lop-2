/**
 * Trang "Ôn Tiếng Anh lớp 2" – NỘI DUNG (chỉ là dữ liệu). Sửa từ, câu, nghĩa thì chỉ cần sửa file này.
 * Nguồn: Phụ lục A, B của tài liệu yêu cầu ngày 20/12/2026 (không nằm trong kho mã).
 * ⚠️ Phụ huynh đối chiếu với sách của bé trước khi dùng.
 *
 * Từ:  { id, unit, en, vi, note }   note: ghi chú phân biệt nghĩa, cũng hiện và được đọc cho bé ('' = không có)
 * Câu: { id, unit, en: [], vi: [] }  cặp hỏi – đáp có 2 dòng, số dòng en và vi bằng nhau
 * Không đổi id đã phát hành: lịch sử làm bài trên iPad lưu theo id.
 */

export const UNITS = {
  1: 'At my birthday party',
  2: 'In the backyard',
  3: 'At the seaside',
  4: 'In the countryside',
  5: 'In the classroom',
  6: 'On the farm',
  7: 'In the kitchen',
  8: 'In the village',
};

export const WORDS = [
  { id: 'u1-pasta', unit: 1, en: 'pasta', vi: 'mì ống', note: 'mì Ý' },
  { id: 'u1-popcorn', unit: 1, en: 'popcorn', vi: 'bỏng ngô', note: 'bắp rang bơ' },
  { id: 'u1-pizza', unit: 1, en: 'pizza', vi: 'bánh pizza', note: '' },
  { id: 'u2-kite', unit: 2, en: 'kite', vi: 'cái diều', note: '' },
  { id: 'u2-bike', unit: 2, en: 'bike', vi: 'xe đạp', note: '' },
  { id: 'u2-kitten', unit: 2, en: 'kitten', vi: 'mèo con', note: '' },
  { id: 'u3-sail', unit: 3, en: 'sail', vi: 'cánh buồm', note: '' },
  { id: 'u3-sand', unit: 3, en: 'sand', vi: 'cát', note: '' },
  { id: 'u3-sea', unit: 3, en: 'sea', vi: 'biển', note: '' },
  { id: 'u4-rainbow', unit: 4, en: 'rainbow', vi: 'cầu vồng', note: '' },
  { id: 'u4-river', unit: 4, en: 'river', vi: 'dòng sông', note: '' },
  { id: 'u4-road', unit: 4, en: 'road', vi: 'con đường', note: '' },
  { id: 'u5-question', unit: 5, en: 'question', vi: 'câu hỏi', note: '' },
  { id: 'u5-square', unit: 5, en: 'square', vi: 'hình vuông', note: '' },
  { id: 'u5-quiz', unit: 5, en: 'quiz', vi: 'bài đố vui', note: 'trắc nghiệm' },
  { id: 'u6-box', unit: 6, en: 'box', vi: 'cái hộp', note: '' },
  { id: 'u6-fox', unit: 6, en: 'fox', vi: 'con cáo', note: '' },
  { id: 'u6-ox', unit: 6, en: 'ox', vi: 'con bò đực', note: '' },
  { id: 'u7-juice', unit: 7, en: 'juice', vi: 'nước ép hoa quả', note: '' },
  { id: 'u7-jelly', unit: 7, en: 'jelly', vi: 'thạch', note: 'rau câu' },
  { id: 'u7-jam', unit: 7, en: 'jam', vi: 'mứt', note: 'phết bánh mì' },
  { id: 'u8-village', unit: 8, en: 'village', vi: 'ngôi làng', note: '' },
  { id: 'u8-van', unit: 8, en: 'van', vi: 'xe tải nhỏ', note: 'xe van' },
  { id: 'u8-volleyball', unit: 8, en: 'volleyball', vi: 'bóng chuyền', note: '' },
];

export const SENTENCES = [
  { id: 's01', unit: 1, en: ['I like popcorn.'], vi: ['Tớ thích bỏng ngô.'] },
  { id: 's02', unit: 1, en: ['I like pasta.'], vi: ['Tớ thích mì ống.'] },
  { id: 's03', unit: 1, en: ['I like pizza.'], vi: ['Tớ thích bánh pizza.'] },
  { id: 's04', unit: 1, en: ['The popcorn is yummy.'], vi: ['Bỏng ngô ngon tuyệt.'] },
  { id: 's05', unit: 1, en: ['The pasta is yummy.'], vi: ['Mì ống ngon tuyệt.'] },
  { id: 's06', unit: 2, en: ['I have a bike.'], vi: ['Tớ có một chiếc xe đạp.'] },
  { id: 's07', unit: 2, en: ['I have a kitten.'], vi: ['Tớ có một chú mèo con.'] },
  { id: 's08', unit: 2, en: ['He\'s flying a kite.'], vi: ['Cậu ấy đang thả diều.'] },
  { id: 's09', unit: 2, en: ['He\'s riding a bike.'], vi: ['Cậu ấy đang đạp xe.'] },
  { id: 's10', unit: 2, en: ['She\'s playing with a kitten.'], vi: ['Cô ấy đang chơi với một chú mèo con.'] },
  { id: 's11', unit: 2, en: ['Is he flying a kite?', 'Yes, he is.'], vi: ['Cậu ấy đang thả diều phải không?', 'Đúng vậy.'] },
  { id: 's12', unit: 2, en: ['Is she riding a bike?', 'No, she isn\'t.'], vi: ['Cô ấy đang đạp xe phải không?', 'Không phải.'] },
  { id: 's13', unit: 3, en: ['I can see the sail.'], vi: ['Tớ nhìn thấy cánh buồm.'] },
  { id: 's14', unit: 3, en: ['I can see the sand.'], vi: ['Tớ nhìn thấy cát.'] },
  { id: 's15', unit: 3, en: ['I can see the sea.'], vi: ['Tớ nhìn thấy biển.'] },
  { id: 's16', unit: 3, en: ['Let\'s look at the sea!'], vi: ['Chúng mình hãy nhìn biển nhé!'] },
  { id: 's17', unit: 3, en: ['Let\'s look at the sail!'], vi: ['Chúng mình hãy nhìn cánh buồm nhé!'] },
  { id: 's18', unit: 3, en: ['Let\'s look at the sand!'], vi: ['Chúng mình hãy nhìn cát nhé!'] },
  { id: 's19', unit: 4, en: ['There\'s a river.'], vi: ['Có một dòng sông.'] },
  { id: 's20', unit: 4, en: ['There\'s a road.'], vi: ['Có một con đường.'] },
  { id: 's21', unit: 4, en: ['There\'s a rainbow.'], vi: ['Có một cầu vồng.'] },
  { id: 's22', unit: 4, en: ['What can you see?', 'I can see a rainbow.'], vi: ['Cậu nhìn thấy gì?', 'Tớ nhìn thấy một cầu vồng.'] },
  { id: 's23', unit: 4, en: ['What can you see?', 'I can see a road.'], vi: ['Cậu nhìn thấy gì?', 'Tớ nhìn thấy một con đường.'] },
  { id: 's24', unit: 4, en: ['What can you see?', 'I can see a river.'], vi: ['Cậu nhìn thấy gì?', 'Tớ nhìn thấy một dòng sông.'] },
  { id: 's25', unit: 5, en: ['He\'s colouring a square.'], vi: ['Cậu ấy đang tô màu một hình vuông.'] },
  { id: 's26', unit: 5, en: ['She\'s doing a quiz.'], vi: ['Cô ấy đang làm một bài đố vui.'] },
  { id: 's27', unit: 5, en: ['She\'s answering a question.'], vi: ['Cô ấy đang trả lời một câu hỏi.'] },
  { id: 's28', unit: 5, en: ['What\'s she doing?', 'She\'s colouring a square.'], vi: ['Cô ấy đang làm gì?', 'Cô ấy đang tô màu một hình vuông.'] },
  { id: 's29', unit: 5, en: ['What\'s he doing?', 'He\'s doing a quiz.'], vi: ['Cậu ấy đang làm gì?', 'Cậu ấy đang làm một bài đố vui.'] },
  { id: 's30', unit: 5, en: ['What\'s he doing?', 'He\'s answering a question.'], vi: ['Cậu ấy đang làm gì?', 'Cậu ấy đang trả lời một câu hỏi.'] },
  { id: 's31', unit: 6, en: ['I can see an ox.'], vi: ['Tớ nhìn thấy một con bò đực.'] },
  { id: 's32', unit: 6, en: ['I can see a fox.'], vi: ['Tớ nhìn thấy một con cáo.'] },
  { id: 's33', unit: 6, en: ['I can see a box.'], vi: ['Tớ nhìn thấy một cái hộp.'] },
  { id: 's34', unit: 6, en: ['Is there a fox?', 'Yes, there is.'], vi: ['Có con cáo nào không?', 'Có.'] },
  { id: 's35', unit: 6, en: ['Is there an ox?', 'No, there isn\'t.'], vi: ['Có con bò đực nào không?', 'Không có.'] },
  { id: 's36', unit: 6, en: ['Is there a box?', 'Yes, there is.'], vi: ['Có cái hộp nào không?', 'Có.'] },
  { id: 's37', unit: 7, en: ['I like jelly.'], vi: ['Tớ thích thạch.'] },
  { id: 's38', unit: 7, en: ['I like juice.'], vi: ['Tớ thích nước ép hoa quả.'] },
  { id: 's39', unit: 7, en: ['I like jam.'], vi: ['Tớ thích mứt.'] },
  { id: 's40', unit: 7, en: ['Pass me the juice, please.', 'Here you are.'], vi: ['Làm ơn đưa giúp tớ nước ép hoa quả.', 'Của cậu đây.'] },
  { id: 's41', unit: 7, en: ['Pass me the jam, please.', 'Here you are.'], vi: ['Làm ơn đưa giúp tớ mứt.', 'Của cậu đây.'] },
  { id: 's42', unit: 7, en: ['Pass me the jelly, please.', 'Here you are.'], vi: ['Làm ơn đưa giúp tớ thạch.', 'Của cậu đây.'] },
  { id: 's43', unit: 8, en: ['This is a van.'], vi: ['Đây là một chiếc xe tải nhỏ.'] },
  { id: 's44', unit: 8, en: ['This is a village.'], vi: ['Đây là một ngôi làng.'] },
  { id: 's45', unit: 8, en: ['This is a volleyball.'], vi: ['Đây là một quả bóng chuyền.'] },
  { id: 's46', unit: 8, en: ['Can you draw a van?', 'Yes, I can.'], vi: ['Cậu vẽ được xe tải nhỏ không?', 'Tớ vẽ được.'] },
  { id: 's47', unit: 8, en: ['Can you draw a volleyball?', 'No, I can\'t.'], vi: ['Cậu vẽ được quả bóng chuyền không?', 'Tớ không vẽ được.'] },
  { id: 's48', unit: 8, en: ['Can you draw a village?', 'Yes, I can.'], vi: ['Cậu vẽ được ngôi làng không?', 'Tớ vẽ được.'] },
];

/** Ngân hàng theo loại bài. */
export const BANK = { word: WORDS, sentence: SENTENCES };
