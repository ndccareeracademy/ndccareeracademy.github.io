// Perjalanan setetes minyak: narasi, suhu perkiraan (awal, akhir), fase, warna tetes.
export const RIDE=[
 {
  "t": "Sekarang kita mengecil dan ikut masuk bersama setetes minyak mentah. Perjalanan dimulai dari dalam tangki, pada suhu lingkungan.",
  "T": [
   30,
   30
  ],
  "f": "Cair",
  "c": 12088362,
  "n": "Tangki TK-301"
 },
 {
  "t": "Kita terhisap ke mata impeller pompa. Impeller melempar kita ke luar, kecepatan naik, lalu volute mengubahnya menjadi tekanan.",
  "T": [
   30,
   32
  ],
  "f": "Cair, tekanan naik",
  "c": 12745772,
  "n": "Pompa P-304"
 },
 {
  "t": "Di desalter, medan listrik menarik butiran air dan garam menjauh dari kita. Air jatuh ke bawah, sedangkan kita keluar lewat atas dalam keadaan bersih.",
  "T": [
   130,
   130
  ],
  "f": "Cair, bebas garam",
  "c": 14256688,
  "n": "Desalter D-401"
 },
 {
  "t": "Masuk ke tube heat exchanger. Produk panas mengalir di sisi shell, dan panasnya menembus dinding tube. Kita makin hangat tanpa membakar bahan bakar.",
  "T": [
   135,
   250
  ],
  "f": "Cair, makin panas",
  "c": 15234602,
  "n": "Heat exchanger E-501"
 },
 {
  "t": "Sekarang fired heater. Nyala api meradiasi tube, dan suhu kita naik sampai sekitar tiga ratus lima puluh derajat Celsius. Sebagian dari kita mulai menjadi uap.",
  "T": [
   250,
   350
  ],
  "f": "Campuran cair dan uap",
  "c": 16734751,
  "n": "Fired heater H-503"
 },
 {
  "t": "Kita tiba di kolom distilasi. Fraksi berat jatuh ke bawah, sedangkan kita, fraksi ringan, naik menembus tray demi tray menuju puncak yang lebih dingin.",
  "T": [
   350,
   120
  ],
  "f": "Uap",
  "c": 16769704,
  "n": "Kolom C-601"
 },
 {
  "t": "Di kondensor, udara dari kipas mengambil panas kita. Uap berubah kembali menjadi cairan. Sekarang nama kita adalah nafta.",
  "T": [
   120,
   45
  ],
  "f": "Uap menjadi cair",
  "c": 16767098,
  "n": "Kondensor E-602"
 },
 {
  "t": "Di reflux drum, gas, nafta, dan air berpisah. Sebagian kembali ke kolom sebagai refluks, dan kita melanjutkan perjalanan lewat pipe rack.",
  "T": [
   45,
   40
  ],
  "f": "Cair",
  "c": 16041034,
  "n": "Reflux drum V-603"
 },
 {
  "t": "Sebelum menjadi bensin, nafta masih diolah lagi untuk menaikkan angka oktannya. Setelah itu produk disimpan di tangki dan diuji di laboratorium.",
  "T": [
   35,
   30
  ],
  "f": "Cair",
  "c": 16041034,
  "n": "Tangki TK-1201"
 },
 {
  "t": "Akhirnya, produk mengalir lewat loading arm ke truk tangki. Dari satu tetes minyak mentah, menjadi energi yang menggerakkan kehidupan kita.",
  "T": [
   30,
   30
  ],
  "f": "Cair",
  "c": 16041034,
  "n": "Loading gantry LG-1203"
 }
];
