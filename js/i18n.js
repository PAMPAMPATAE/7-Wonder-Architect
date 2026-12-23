export const WONDER_TH = {
  giza: "กีซา",
  rhodes: "โรดส์",
  alexandria: "อเล็กซานเดรีย",
  ephesus: "เอฟิซัส",
  babylon: "บาบิโลน",
  olympia: "โอลิมเปีย",
  halicarnassus: "ฮาลิคาร์นาสซัส"
};

export const WONDER_ABILITY_TH = {
  giza: "พีระมิดเน้นคะแนนดิบสูง (ไม่มีความสามารถพิเศษ แต่คะแนนแต่ละขั้นสูงมาก)",
  rhodes: "เด่นด้านการทหาร: ได้โล่เพิ่มเมื่อสร้างบางขั้น ช่วยชิงโทเคนชัยชนะในสงคราม",
  alexandria: "จั่วการ์ดจากกองใดก็ได้ (ซ้าย กลาง หรือขวา) เมื่อสร้างบางขั้น",
  ephesus: "จั่วการ์ดจากกองกลางเพิ่มได้ และได้เปรียบในการสะสมการ์ด",
  babylon: "เด่นด้านวิทยาการ: เลือกโทเคนความก้าวหน้าเพิ่มได้เมื่อสร้างถึงขั้นที่กำหนด",
  olympia: "ได้สิทธิ์หยิบการ์ดจากกองซ้ายหรือขวาของเพื่อนบ้านบางใบมาใช้ได้",
  halicarnassus: "หยิบการ์ดจากกองทิ้งหรือเลือกการ์ดสำคัญจากด้านข้างได้ง่ายขึ้น"
};

export const WONDER_SVG = {
  giza: `<svg viewBox="0 0 120 70" class="wonder-svg" aria-label="Giza"><polygon points="60,8 12,62 108,62" fill="#eab308" stroke="#fef08a" stroke-width="2"/><line x1="60" y1="8" x2="72" y2="62" stroke="#a16207" stroke-width="2"/></svg>`,
  rhodes: `<svg viewBox="0 0 120 70" class="wonder-svg" aria-label="Rhodes"><rect x="26" y="48" width="18" height="14" fill="#ca8a04"/><rect x="76" y="48" width="18" height="14" fill="#ca8a04"/><path d="M35 48 L48 28 L60 22 L72 28 L85 48" fill="none" stroke="#eab308" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="14" r="6" fill="#fef08a"/></svg>`,
  alexandria: `<svg viewBox="0 0 120 70" class="wonder-svg" aria-label="Alexandria"><rect x="44" y="46" width="32" height="16" fill="#ca8a04"/><rect x="48" y="28" width="24" height="18" fill="#eab308"/><rect x="52" y="14" width="16" height="14" fill="#facc15"/><circle cx="60" cy="10" r="5" fill="#fef08a"/></svg>`,
  ephesus: `<svg viewBox="0 0 120 70" class="wonder-svg" aria-label="Ephesus"><polygon points="18,24 60,8 102,24" fill="#eab308"/><rect x="22" y="54" width="76" height="8" fill="#ca8a04"/><rect x="28" y="24" width="7" height="30" fill="#fef08a"/><rect x="44" y="24" width="7" height="30" fill="#fef08a"/><rect x="69" y="24" width="7" height="30" fill="#fef08a"/><rect x="85" y="24" width="7" height="30" fill="#fef08a"/></svg>`,
  babylon: `<svg viewBox="0 0 120 70" class="wonder-svg" aria-label="Babylon"><rect x="22" y="44" width="76" height="18" fill="#ca8a04"/><rect x="30" y="30" width="60" height="14" fill="#eab308"/><rect x="40" y="18" width="40" height="12" fill="#facc15"/><path d="M26 44 Q32 34 38 44 M54 30 Q60 20 66 30 M82 44 Q88 34 94 44" fill="#16a34a"/></svg>`,
  olympia: `<svg viewBox="0 0 120 70" class="wonder-svg" aria-label="Olympia"><rect x="32" y="46" width="56" height="16" fill="#ca8a04"/><rect x="46" y="24" width="28" height="22" fill="#eab308"/><circle cx="60" cy="16" r="7" fill="#fef08a"/><line x1="40" y1="32" x2="80" y2="32" stroke="#78350f" stroke-width="2"/></svg>`,
  halicarnassus: `<svg viewBox="0 0 120 70" class="wonder-svg" aria-label="Halicarnassus"><rect x="30" y="44" width="60" height="18" fill="#ca8a04"/><rect x="36" y="28" width="48" height="16" fill="#eab308"/><polygon points="34,28 60,10 86,28" fill="#facc15"/><rect x="48" y="34" width="6" height="10" fill="#78350f"/><rect x="66" y="34" width="6" height="10" fill="#78350f"/></svg>`
};

export const RESOURCE_TH = {
  wood: "ไม้",
  stone: "หิน",
  brick: "อิฐ",
  papyrus: "กระดาษปาปิรุส",
  glass: "แก้ว",
  coin: "เหรียญ"
};

export const SCIENCE_TH = {
  compass: "วงเวียน",
  gear: "เฟือง",
  tablet: "แผ่นจารึก"
};

export const PROGRESS_TH = {
  urbanism: { name: "ผังเมือง", desc: "จั่วการ์ดโบนัสฟรีเมื่อจั่วเทา/เหลือง" },
  arts: { name: "ศิลปะ", desc: "+4 คะแนนหากสิ่งมหัศจรรย์ไม่เสร็จ, +6 หากเสร็จ" },
  engineering: { name: "วิศวกรรม", desc: "ไม่สนเงื่อนไขทรัพยากรซ้ำ/ต่าง" },
  tactics: { name: "ยุทธวิธี", desc: "+2 โล่ในการรบ" },
  politics: { name: "การเมือง", desc: "+1 คะแนนต่อสัญลักษณ์แมวบนการ์ดน้ำเงิน" },
  strategy: { name: "กลยุทธ์", desc: "+1 คะแนนต่อโทเคนชัยชนะทางทหาร" },
  education: { name: "การศึกษา", desc: "+2 คะแนนต่อโทเคนความก้าวหน้า" },
  culture: { name: "วัฒนธรรม", desc: "+4 คะแนนเมื่อจบเกม" },
  economy: { name: "เศรษฐกิจ", desc: "การ์ดเหรียญเหลืองนับเป็นทรัพยากรอิสระ 2" },
  law: { name: "กฎหมาย", desc: "นับเป็นสัญลักษณ์วิทยาการเพิ่ม 1" },
  architecture: { name: "สถาปัตยกรรม", desc: "+2 คะแนนต่อขั้นสิ่งมหัศจรรย์ที่สร้าง" }
};
