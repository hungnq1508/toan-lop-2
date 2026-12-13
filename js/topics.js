/**
 * DANH MỤC CHỦ ĐỀ
 * ------------------------------------------------------------------
 * Mỗi chủ đề là một module độc lập trong js/generators/ với dạng:
 *   export default {
 *     id, order, semester, max, name, icon, color,
 *     // semester: 1 | 2 (học kì trong sách Kết nối tri thức); max: số lớn nhất trong đề (100 | 1000)
 *     load?: async () => {},        // (tuỳ chọn) nạp dữ liệu JSON
 *     generate(level) { return question; }   // level: 1 Dễ, 2 Vừa, 3 Khó
 *   }
 *
 * THÊM CHỦ ĐỀ MỚI: tạo js/generators/<ten>.js theo mẫu trên, rồi thêm 1 dòng import
 * + 1 phần tử vào mảng TOPICS bên dưới
 * (và thêm file vào danh sách PRECACHE trong service-worker.js).
 * Không cần sửa phần lõi (engine, giao diện, lưu trữ).
 */
import numbers from './generators/numbers.js';
import terms from './generators/terms.js';
import addSub20 from './generators/add-sub-20.js';
import addSub100 from './generators/add-sub-100.js';
import geometry from './generators/geometry.js';
import statistics from './generators/statistics.js';
import wordProblems from './generators/word-problems.js';
import massCapacity from './generators/mass-capacity.js';
import time from './generators/time.js';
import multiplyDivide from './generators/multiply-divide.js';
import solids from './generators/solids.js';
import numbers1000 from './generators/numbers-1000.js';
import lengthMoney from './generators/length-money.js';
import addSub1000 from './generators/add-sub-1000.js';

/** Thứ tự hiển thị theo thứ tự bài trong sách Kết nối tri thức với cuộc sống. */
export const TOPICS = [
  numbers, terms, addSub20, wordProblems, massCapacity, addSub100, geometry, time,
  multiplyDivide, solids, numbers1000, lengthMoney, addSub1000, statistics,
].sort((a, b) => a.order - b.order);

/** 7 chủ đề của bản đầu tiên (file sao lưu cũ không có `knownTopics` thì coi là biết 7 chủ đề này). */
export const LEGACY_TOPIC_IDS = ['so-den-100', 'thanh-phan', 'cong-tru-20', 'cong-tru-100', 'hinh-hoc', 'thong-ke', 'loi-van'];

export const SEMESTERS = [
  { id: 1, name: 'Học kì 1' },
  { id: 2, name: 'Học kì 2' },
];

/** Các chủ đề của một học kì (giữ thứ tự sách). */
export function topicsOfSemester(semester, list = TOPICS) {
  return list.filter((t) => t.semester === semester);
}

export const LEVELS = [
  { id: 1, name: 'Dễ', icon: '🌱' },
  { id: 2, name: 'Vừa', icon: '🌿' },
  { id: 3, name: 'Khó', icon: '🌳' },
];

export const MODES = {
  practice: { id: 'practice', name: 'Luyện tập', icon: '🎯' },
  test: { id: 'test', name: 'Kiểm tra', icon: '📝' },
};

export const MIXED_ID = 'tong-hop';
export const MIXED = { id: MIXED_ID, name: 'Tổng hợp', icon: '🧩', color: '#475569' };

export function getTopic(id) {
  return TOPICS.find((t) => t.id === id);
}

/**
 * Số chữ số tối đa được gõ cho câu điền số: theo giới hạn số của chủ đề
 * (học kì 1: 3 chữ số cho số 100; học kì 2: 4 chữ số cho số 1000), không ít hơn độ dài đáp án.
 */
export function inputLength(qn) {
  const max = getTopic(qn.topic)?.max ?? 100;
  return Math.max(3, String(max).length, String(qn.answer ?? '').length);
}

export function topicName(id) {
  return id === MIXED_ID ? MIXED.name : getTopic(id)?.name || id;
}

export function levelName(id) {
  return LEVELS.find((l) => l.id === id)?.name || '';
}

/** Nạp dữ liệu cho các chủ đề cần (gọi 1 lần khi khởi động). */
export async function loadTopics() {
  await Promise.all(TOPICS.map((t) => (t.load ? t.load() : null)));
}
