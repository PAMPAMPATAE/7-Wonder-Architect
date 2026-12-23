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
  giza:
    "สายคะแนนดิบเน้น ๆ: ไม่มีเอฟเฟกต์แทรกซ้อน แต่คะแนนแต่ละขั้นสูงมาก เหมาะกับคนอยากปั้นแต้มจากสิ่งมหัศจรรย์ตรง ๆ แค่เก็บทรัพยากรให้ตรงเงื่อนไข (ซ้ำ/ต่าง) แล้วต่อให้ครบ 5 ขั้นก็ทำแต้มนำได้",
  rhodes:
    "สายรบดุ: จุดเด่นคือโล่ (🛡️) และความได้เปรียบตอนเกิดสงคราม (⚔️) เวลาสร้างถึงขั้นที่กำหนดจะได้โล่เพิ่ม ทำให้ชนะเพื่อนบ้านซ้าย-ขวาได้ง่ายขึ้น เก็บโทเคนชัยชนะทางทหารได้รัว ๆ และแปลงเป็นแต้มตอนจบเกม",
  alexandria:
    "สายยืดหยุ่น/คุมจังหวะ: ลดปัญหาการ์ดไม่เข้ามือ เพราะมีจังหวะเลือกจั่วจากกองได้ยืดหยุ่นกว่า (ซ้าย/กลาง/ขวา) ช่วยให้หาทรัพยากรที่ขาดเพื่อต่อขั้นถัดไปได้ไว และปรับแผนตามบอร์ดคู่แข่งได้ง่าย",
  ephesus:
    "สายเก็บของกองกลาง: เน้นเล่นกับกองกลางและจังหวะสะสมทรัพยากร/การ์ด เหมาะกับคนที่ชอบอ่านว่าคนอื่นทิ้งหรือเปิดอะไรไว้ แล้วฉวยจังหวะดึงของสำคัญมาต่อยอดคอมโบของตัวเอง",
  babylon:
    "สายวิทยาการ & โทเคน: เด่นเรื่องการเก็บสัญลักษณ์วิทยาการ (🔬) เพื่อปลดล็อกโทเคนความก้าวหน้า (Progress Tokens) ได้ไวขึ้น โทเคนพวกนี้จะให้บัฟถาวรหรือโบนัสแต้มพิเศษตอนจบเกม (เช่น คูณแต้มจากขั้น/แมว/สงคราม)",
  olympia:
    "สายพึ่งเพื่อนบ้าน: เล่นกับกองซ้าย-ขวาของคนที่นั่งติดเราได้คุ้มเป็นพิเศษ เหมาะกับโต๊ะที่คนข้าง ๆ เปิดทรัพยากรหรือการ์ดสีดี ๆ ให้ดึงไปใช้ ช่วยลดคอขวดตอนสร้างขั้นกลาง-ปลายเกม",
  halicarnassus:
    "สายคัมแบ็ก & เก็บตก: เด่นด้านการเก็บการ์ด/จังหวะพลิกเกมจากกองหรือตัวเลือกเสริม ทำให้แม้ช่วงต้นจะช้าหรือโดนตัดหน้า ก็ยังมีทางเลือกดึงชิ้นส่วนสำคัญกลับมาปั้นแต้มช่วงท้ายได้"
};

export const WONDER_SVG = {
  giza: `
    <svg viewBox="0 0 140 82" class="wonder-svg" aria-label="Giza tiles">
      <g class="tile-group" stroke="#1c1917" stroke-width="2.5" stroke-linejoin="round">
        <polygon points="70,12 54,30 86,30" fill="#fde047"/>
        <polygon points="54,30 38,48 70,48" fill="#eab308"/>
        <polygon points="70,30 86,30 102,48 70,48" fill="#ca8a04"/>
        <polygon points="38,48 20,70 55,70 55,48" fill="#eab308"/>
        <polygon points="55,48 85,48 85,70 55,70" fill="#facc15"/>
        <polygon points="85,48 102,48 120,70 85,70" fill="#a16207"/>
      </g>
    </svg>
  `,
  rhodes: `
    <svg viewBox="0 0 140 82" class="wonder-svg" aria-label="Rhodes tiles">
      <g class="tile-group" stroke="#1c1917" stroke-width="2.5" stroke-linejoin="round">
        <rect x="20" y="52" width="24" height="18" rx="2" fill="#ca8a04"/>
        <rect x="96" y="52" width="24" height="18" rx="2" fill="#ca8a04"/>
        <rect x="24" y="34" width="16" height="18" rx="2" fill="#eab308"/>
        <rect x="100" y="34" width="16" height="18" rx="2" fill="#eab308"/>
        <rect x="52" y="42" width="36" height="28" rx="3" fill="#facc15"/>
        <polygon points="70,10 52,26 70,42 88,26" fill="#fef08a"/>
      </g>
    </svg>
  `,
  alexandria: `
    <svg viewBox="0 0 140 82" class="wonder-svg" aria-label="Alexandria tiles">
      <g class="tile-group" stroke="#1c1917" stroke-width="2.5" stroke-linejoin="round">
        <rect x="42" y="54" width="56" height="16" rx="2" fill="#a16207"/>
        <rect x="48" y="38" width="44" height="16" rx="2" fill="#ca8a04"/>
        <rect x="54" y="22" width="32" height="16" rx="2" fill="#eab308"/>
        <rect x="60" y="10" width="20" height="12" rx="2" fill="#fde047"/>
        <line x1="70" y1="10" x2="70" y2="70" stroke="#1c1917" stroke-width="2"/>
      </g>
    </svg>
  `,
  ephesus: `
    <svg viewBox="0 0 140 82" class="wonder-svg" aria-label="Ephesus tiles">
      <g class="tile-group" stroke="#1c1917" stroke-width="2.5" stroke-linejoin="round">
        <polygon points="18,28 70,10 122,28" fill="#fde047"/>
        <rect x="22" y="58" width="96" height="12" rx="2" fill="#ca8a04"/>
        <rect x="28" y="28" width="14" height="30" rx="1.5" fill="#eab308"/>
        <rect x="49" y="28" width="14" height="30" rx="1.5" fill="#facc15"/>
        <rect x="77" y="28" width="14" height="30" rx="1.5" fill="#facc15"/>
        <rect x="98" y="28" width="14" height="30" rx="1.5" fill="#eab308"/>
      </g>
    </svg>
  `,
  babylon: `
    <svg viewBox="0 0 140 82" class="wonder-svg" aria-label="Babylon tiles">
      <g class="tile-group" stroke="#1c1917" stroke-width="2.5" stroke-linejoin="round">
        <rect x="18" y="52" width="104" height="18" rx="2" fill="#a16207"/>
        <rect x="30" y="35" width="80" height="17" rx="2" fill="#ca8a04"/>
        <rect x="44" y="19" width="52" height="16" rx="2" fill="#eab308"/>
        <rect x="22" y="45" width="14" height="7" rx="1" fill="#22c55e"/>
        <rect x="63" y="28" width="14" height="7" rx="1" fill="#22c55e"/>
        <rect x="104" y="45" width="14" height="7" rx="1" fill="#22c55e"/>
      </g>
    </svg>
  `,
  olympia: `
    <svg viewBox="0 0 140 82" class="wonder-svg" aria-label="Olympia tiles">
      <g class="tile-group" stroke="#1c1917" stroke-width="2.5" stroke-linejoin="round">
        <rect x="26" y="56" width="88" height="14" rx="2" fill="#a16207"/>
        <rect x="34" y="42" width="72" height="14" rx="2" fill="#ca8a04"/>
        <rect x="44" y="24" width="16" height="18" rx="1.5" fill="#eab308"/>
        <rect x="62" y="24" width="16" height="18" rx="1.5" fill="#facc15"/>
        <rect x="80" y="24" width="16" height="18" rx="1.5" fill="#eab308"/>
        <polygon points="40,24 70,10 100,24" fill="#fde047"/>
      </g>
    </svg>
  `,
  halicarnassus: `
    <svg viewBox="0 0 140 82" class="wonder-svg" aria-label="Halicarnassus tiles">
      <g class="tile-group" stroke="#1c1917" stroke-width="2.5" stroke-linejoin="round">
        <rect x="24" y="52" width="92" height="18" rx="2" fill="#a16207"/>
        <rect x="34" y="34" width="36" height="18" rx="2" fill="#ca8a04"/>
        <rect x="70" y="34" width="36" height="18" rx="2" fill="#eab308"/>
        <polygon points="32,34 70,10 108,34" fill="#facc15"/>
        <rect x="58" y="40" width="24" height="30" rx="2" fill="#fde047"/>
      </g>
    </svg>
  `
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
  urbanism: { icon: "🏙️", name: "ผังเมือง", desc: "จั่วการ์ดโบนัสฟรีเมื่อจั่วเทา/เหลือง" },
  arts: { icon: "🎨", name: "ศิลปะ", desc: "+4 คะแนนหากสิ่งมหัศจรรย์ไม่เสร็จ, +6 หากเสร็จ" },
  engineering: { icon: "⚙️", name: "วิศวกรรม", desc: "ไม่สนเงื่อนไขทรัพยากรซ้ำ/ต่าง" },
  tactics: { icon: "🛡️", name: "ยุทธวิธี", desc: "+2 โล่ในการรบ" },
  politics: { icon: "🐈‍⬛", name: "การเมือง", desc: "+1 คะแนนต่อสัญลักษณ์แมวบนการ์ดน้ำเงิน" },
  strategy: { icon: "⚔️", name: "กลยุทธ์", desc: "+1 คะแนนต่อโทเคนชัยชนะทางทหาร" },
  education: { icon: "🎓", name: "การศึกษา", desc: "+2 คะแนนต่อโทเคนความก้าวหน้า" },
  culture: { icon: "🏛️", name: "วัฒนธรรม", desc: "+4 คะแนนเมื่อจบเกม" },
  economy: { icon: "🪙", name: "เศรษฐกิจ", desc: "การ์ดเหรียญเหลืองนับเป็นทรัพยากรอิสระ 2" },
  law: { icon: "⚖️", name: "กฎหมาย", desc: "นับเป็นสัญลักษณ์วิทยาการเพิ่ม 1" },
  architecture: { icon: "📐", name: "สถาปัตยกรรม", desc: "+2 คะแนนต่อขั้นสิ่งมหัศจรรย์ที่สร้าง" }
};
