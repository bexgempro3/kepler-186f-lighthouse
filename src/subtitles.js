// Subtitle cues locked to audio/subtitles.vtt (+0.35s mix.py narration offset)
export const SUBTITLE_CUES = [
  { start: 0.35, end: 5.19, text: "Di tepi samudra beku Kepler-186f," },
  { start: 5.19, end: 8.49, text: "sebuah mercusuar tua berdiri sendiri." },
  { start: 8.49, end: 11.59, text: "Ribuan tahun setelah penciptanya pergi," },
  { start: 11.59, end: 13.55, text: "cahayanya tetap berputar," },
  { start: 13.55, end: 15.85, text: "mengirim sinyal ke langit yang bisu." },
  { start: 15.85, end: 18.63, text: "Di balik kaca yang membeku," },
  { start: 18.63, end: 22.65, text: "roda gigi kuningan terus berderit melawan badai." },
  { start: 22.65, end: 24.99, text: "Inti kristalnya kian meredup," },
  { start: 24.99, end: 27.71, text: "namun tak pernah padam." },
  { start: 27.71, end: 31.35, text: "Lalu pada suatu malam, sinarnya terhenti." },
  { start: 32.35, end: 37.15, text: "Dan dari balik awan badai, sebuah kilatan biru turun menjawab penantiannya." },
  { start: 37.55, end: 39.35, text: "Mercusuar itu pun bangkit!" },
  { start: 39.65, end: 45.15, text: "Inti kristalnya menyala keemasan, menembakkan pilar cahaya menembus langit," },
  { start: 45.65, end: 48.75, text: "menyalakan aurora di seluruh samudra es." },
  { start: 49.15, end: 53.35, text: "Di cakrawala, sebuah kapal penjelajah turun perlahan." },
  { start: 53.85, end: 59.44, text: "Penantian seribu tahun akhirnya terjawab, dan ia tak lagi sendirian." },
];

export function updateSubtitles(t, el, titleEl, endEl) {
  if (el) {
    const active = SUBTITLE_CUES.find((c) => t >= c.start && t <= c.end);
    if (active) {
      el.textContent = active.text;
      el.style.opacity = "1";
    } else {
      el.style.opacity = "0";
    }
  }
  if (titleEl) {
    const alpha =
      t < 0.6 ? 0 : t < 1.3 ? (t - 0.6) / 0.7 : t < 3.8 ? 1 : t < 4.6 ? 1 - (t - 3.8) / 0.8 : 0;
    titleEl.style.opacity = alpha.toFixed(3);
  }
  if (endEl) {
    const alpha = t < 59.5 ? 0 : t < 60.5 ? (t - 59.5) / 1.0 : 1;
    endEl.style.opacity = alpha.toFixed(3);
  }
}
