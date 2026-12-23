# Story Lore & Narrative Context

Referensi kanon cerita **Pixel Dodge / Kota Pelajar** untuk pengembangan skenario jangka panjang. Baca file ini saat prompt mengandung `--story`.

## 1. Premis & Hukum Dunia (Canon)
- **Latar**: **Kota Pelajar (Jogja)** di malam hari (nuansa Indonesia).
- **Monster**: **Tidak bisa dilihat oleh manusia biasa**, tetapi bisa **mengkonsumsi manusia** (sampai tak tersisa) untuk **naik level**. Dampaknya, muncul banyak **berita orang hilang** di kota.
  - **Tingkatan Monster (Canon)**:
    - **Kelas bawah** (lv 1, 2, 3)
    - **Kelas biasa** (lv 1, 2, 3)
    - **Kelas menengah** (lv 1, 2, 3, 4, 5)
    - **Kelas menengah keatas** (lv 1, 2, 3, 4)
    - **Kelas tinggi** (lv 1, 2, 3)
    - **Kelas sangat tinggi** (lv 1, 2)
    - **Kelas extreme** (lv 1, 2, 3)
  - **Monster Berakal & Penyamaran (Canon)**: Ada monster berakal yang bisa berbicara dan menyamar dalam wujud manusia. Ambisi besar kaumnya: memenangkan kegelapan agar **berkuasa lebih dari jatah siklus 700 tahun**, dan **terkait dengan pemimpin bangsa** *(motif mendalamnya masih disimpan)*.
  - **Rahasia Dunia & Mantra Dukun (Canon)**: Ketidakterlihatan monster **bukan murni alami**—ada **campur tangan pemimpin bangsa Indonesia dan antek-anteknya** di balik layar. Di Jogja, **mantra dukun** membuat masyarakat tidak melihat monster dan merasa semuanya baik-baik saja. Jika insiden telanjur terjadi, **tim pemerintah** turun tangan membersihkan TKP untuk mengamankan barang bukti dan memfitnah saksi (mis. menyebut saksi mabuk sebagai orang gila).
  - **Lonjakan Terkini (Canon)**: Sebelumnya aktivitas monster masih relatif dalam kendali pemerintah, namun belakangan semakin banyak monster lepas kendali yang memangsa warga hingga tak tersisa—memicu lonjakan tajam kasus orang hilang.
  - **Siklus 1400 Tahun & Penyimpangan Ramalan (Canon)**: Setiap **1400 tahun** terjadi siklus **700 tahun masa kegelapan** dan **700 tahun masa cahaya**. Di setiap peralihan gelap → terang, lahir tokoh utama penyelamat umat manusia. Siklus ini telah terjadi **4 kali**, dan **MC adalah tokoh utama (Mesias ke-5)**. Ramalan aslinya **diubah oleh penguasa sejak 350 tahun lalu** dan disembunyikan menjadi sejarah yang hilang. *(Inspirasi: penyuntingan naskah kuno / perubahan teks suci.)*
- **Penyebab Utama (2 Tahun Lalu — Tragedi Raja Ampat)**: Sekitar **2 tahun lalu**, **segel hutan terlarang tercopot** di daerah **Raja Ampat** akibat keserakahan **penggalian tambang nikel**, memicu **serangan monster besar-besaran** yang sangat chaos dan **menewaskan ribuan orang**.
  - **Zona Hitam & Penutupan Berita**: Raja Ampat ditetapkan sebagai **zona hitam** (terlarang diakses). Publik hanya diberitahu bahwa tragedi itu disebabkan **kebocoran gas beracun akibat kebocoran tambang**.
- **Begal Manusia**: Kriminal manusia nyata yang beroperasi di malam hari. Karena manusia biasa tidak melihat monster, publik hanya mengenal ancaman begal dan kasus orang hilang.
- **Ironi Dunia**: Saat MC bertarung melawan monster di dekat warga, manusia biasa tidak melihat musuhnya. MC memilih memperingatkan warga tentang begal agar tidak berkeliaran terlalu malam.

## 2. Karakter Utama (Player / MC)
- **Nama Asli & Identitas (Canon)**: Nama asli MC adalah **Dilan Bagaskara**. Setelah kontrak aktif (diangkat menjadi Mesias ke-5), **keberadaan administratif/dokumen publiknya** di-refactor menjadi **`Prakasa Nashir Azari`** agar urusan dunia nyata tetap berjalan normal.
- **Label Dialog**: `Player` (ID internal `speaker: 'mc'` di `src/dialogue.js`).
- **Kekuatan**: Memiliki wujud transformasi **Human ↔ Knight** sejak awal cerita (prolog), mampu melihat serta melawan monster, dan memiliki **naluri mendeteksi energi gelap**. Saat tragedi Raja Ampat (2 tahun lalu), MC **belum** memiliki kekuatan Knight.
  - **Domain Mode Knight & Aturan Transformasi (Canon)**: Saat mode Knight aktif, terbentuk **domain beradius 25 meter** di sekitar MC. Orang yang berada di dalam radius 25 m terbebas dari pengaruh **mantra dukun Jogja** sehingga dapat melihat wujud Knight maupun monster; orang di luar radius 25 m tetap melihat keadaan normal. **MC dilarang/tidak bertransformasi ke wujud Knight jika tidak sedang menghadapi monster** *(fitur bebas transform saat melawan manusia di build sekarang hanya untuk mode testing)*.
  - **Deteksi Energi Gelap (Canon)**: Energi gelap monster yang sedang menyamar agak tersembunyi, namun akan terpicu saat jaraknya cukup dekat dan tercium sebagai **bau yang sangat busuk** bagi pemilik kekuatan cahaya seperti MC.
- **Batasan Origin (Canon)**: MC adalah **orang biasa**, **bukan korban eksperimen**. Ia memperoleh kekuatan melalui **kontrak berharga mahal**: **MC akan dilupakan oleh semua orang** demi mengemban misi menyelamatkan umat manusia. **MC sendiri masih mengingat semuanya**, tetapi semua orang melupakan dirinya.
  - **Aturan Refactor Realitas**: **Ikatan personal** *(ingatan orang & foto bersama)* dihapus—sosok MC di foto **memudar dan terbang seperti debu**. **Keberadaan administratif** *(dokumen/identitas publik)* diganti ke **`Prakasa Nashir Azari`** agar realitas berjalan normal. **Peninggalan ayah kebal** terhadap refactor karena ia adalah sang pembawa pesan. *(Inspirasi: figur manusia biasa yang diangkat menjadi orang yang dijanjikan.)*
- **Alasan Menerima Kontrak (Canon)**: MC sudah **tidak punya apa-apa lagi untuk kehilangan**—ayah meninggal saat ia kecil, ibunya dibunuh, dan pacarnya tewas di Raja Ampat. Hidupnya dipenuhi dendam dan ketidakadilan, namun ia tetap berpegang pada pesan moral ayahnya: *"Jika kamu merasa orang baik sangat langka, maka jadilah salah satunya."*
- **Goa Kuno Arab & Ruh 1400 Tahun (Canon)**:
  - Setiap wilayah yang pernah menjadi titik awal kebangkitan peradaban dari gelap ke terang memiliki **goa kuno** penyimpanan rahasia peradaban. Goa yang didatangi ayah dan MC berada di **Arab** (**goa Mesias ke-3**, bukan Mesir).
  - Di dalamnya terdapat **ruh kuno** yang tertidur selama **1400 tahun** *(inspirasi: kisah Ashabul Kahfi)*, menunggu datangnya **Satrio Piningit / Ratu Adil** *(inspirasi: ramalan Jayabaya)* — sang **Mesias ke-5**.
  - Saat ayah MC mengambil driver di goa itu, ruh kuno terbangun dan menjelaskan bahwa sang mesias adalah **keturunan ayah (MC)**. Ayah tak tega, namun pilihannya mutlak: MC datang menggenapi peran, atau dunia hancur tanpa penyelamat. **Hanya MC** yang dapat mengakses driver tersebut.
  - Begitu driver akhirnya aktif oleh MC, **ruh kuno terbebas**, dan **goa kuno hancur serta terkubur**.
- **Profesi & Keluarga (Canon)**:
  - MC semula berprofesi sebagai **arkeolog**—pilihan yang ia cintai karena mencontoh **sang ayah**.
  - Ia kemudian berhenti dan menjadi **dosen muda** agar bisa menetap di **Jogja** bersama pacarnya.
  - **Ibu MC**: Orang yang paling ia sayangi, **dibunuh oleh agen khusus karena menjadi saksi korupsi** ketika **MC kuliah semester 7**.
  - **Ayah MC & Misi 3 Kitab**: Kedatangan ayah ke goa Mesias ke-3 *(sudah diskenariokan oleh Tuhan Semesta Alam)* berujung pada pesan ruh kuno agar ia mengumpulkan **3 kitab** penjelas rahasia alam semesta sekaligus pembongkar rahasia busuk pemerintah. Ayah berhasil mengamankan **2 kitab** dan **menitipkannya kepada Guardian Knight atas bimbingan ruh kuno**, namun saat mencari **kitab ke-3**, **pesawatnya diserang dan jatuh**—ia meninggal ketika **MC berusia 7 tahun**.
  - **Alasan Tanpa Spoiler**: Ayah hanya menaruh **driver transformasi wujud Knight yang usang** dan **catatan koordinat (lat & long)** menuju goa di Arab (tanpa penjelasan isi ramalan) agar MC menjalani **perjalanan spiritual dan ujiannya sendiri**; ayah sadar perannya sebatas **penyampai pesan**.
  - **Pembukaan Peti (3 Bulan Pasca Raja Ampat)**: Karena terlalu terpukul atas kematian ayahnya, MC menyimpan peti di gudang bawah tanah dan bertahun-tahun terlupakan. **3 bulan setelah tragedi Raja Ampat**, saat membersihkan gudang lama, ia menemukan peti itu lagi dan merasa mentalnya sudah cukup kuat untuk membukanya, lalu berangkat ke Arab dalam kondisi *hopeless* untuk mencari kebenaran.
- **Sifat Saat Awal Cerita**: Tenang, dingin, terbiasa menghadapi bahaya malam, namun hampa/enggan menjelaskan jati dirinya (`"Entahlah..."`).
- **Latar Belakang Pribadi (Canon)**: MC memiliki seorang **pacar** berprofesi sebagai **dokter** (tenaga medis profesional) yang semula berencana **menikah dengannya 2 bulan lagi** *(undangan pernikahan belum sempat dibuat)*. Karena sulitnya akses kesehatan di wilayah terpencil, ia ditugaskan bekerja di **Raja Ampat**—tepat saat segel terlepas—dan akhirnya menjadi **korban hingga meninggal dunia** di sana.

## 3. Struktur Plot Jangka Panjang (Canon)
*(Tanpa pembagian Act.)*
1. **Chapter 1 — *"Bersih-Bersih"*** *(10 adegan; ritme sweeping Jogja naik bertahap sebelum Final Boss)*:
   - **Adegan 1 (Pembuka — Kamar Malam)**: MC terbangun malam hari oleh **suara radio berita orang hilang** yang makin marak *(karena semakin banyak monster lepas kendali dari pemerintah, kerjaan MC ikut menumpuk)*; dengan mata lelah namun penuh dendam & tanggung jawab, ia mengambil baju dan berangkat naik motor untuk *sweeping* kota—**baik monster maupun kejahatan malam**, karena baginya keduanya sama-sama merusak kota.
   - **Transisi Kompleks Perumahan (Tukang Bakso)** *(sudah ada di `src/dialogue.js` — `BAKSO_DIALOGUE_LINES`)*: MC sudah cukup lama tinggal di kompleks tersebut, namun tukang bakso tidak *kepoan*. Percakapan ringan soal kompleks yang sepi karena berita orang hilang serta begal di depan kompleks menjadi jembatan suasana menuju patroli jalan utama.
   - **Adegan 2 (Patroli Awal)**: *Sweeping* monster liar pertama di jalanan sepi Jogja + detail lingkungan (poster *ORANG HILANG*).
   - **Adegan 3 (Penyelamatan Pengendara Motor)** *(sudah ada di `src/dialogue.js` — `RIDER_DIALOGUE_LINES`)*: MC *(belum bermasker)* bertarung dalam **wujud Human** (dilarang transform karena lawannya begal manusia). Pengendara motor berterima kasih; `Player` memperingatkan (*"Kota pelajar ini milik begal di malam hari...."*); ditanya *"Siapa kamu sebenarnya?"*, `Player` menjawab *"Entahlah..."*.
   - **Adegan 4 (Gerobak Angkringan Malam)**: Monster diam-diam mengintai di belakang penjual yang hampir tutup; MC membereskannya dengan **tebasan jarak jauh** agar penjual tetap berada di luar radius domain 25 m (tidak terpengaruh). Penjual cuma mengira angin kencang/kucing sambil nyeletuk *"Sekarang makin sering orang hilang, Mas... jangan keluyuran kemaleman."* `Player` hanya mengangguk singkat, lalu **sekalian membeli masker di sana dan mulai memakainya setelah meninggalkan angkringan**.
   - **Adegan 5 (Lorong Kosan Sepi)**: Seorang mahasiswa pulang malam nyaris dicegat monster liar di lorong gelap; MC membereskannya dari jarak aman—mahasiswa cuma merinding lalu buru-buru masuk pagar kos tanpa sadar baru diselamatkan.
   - **Adegan 6 (Pos Kamling / Bapak-Bapak Ronda)**: Setelah melewati kompleks pemukiman, MC melewati pos ronda yang heboh membicarakan begal & orang hilang. Mereka memperingatkan MC agar hati-hati—padahal beberapa detik sebelumnya MC baru saja membereskan monster di gang sebelah yang tak mereka lihat.
   - **Adegan 7 (Komplotan Begal Mabuk → Satu Kabur)**: Lelah bersembunyi sementara jumlah begal tak pernah menurun, MC **memakai masker** sebagai *vigilante* untuk menanamkan rasa takut, lalu mengalahkan komplotan begal mabuk yang menggoda perempuan **dengan tangan kosong**. **Satu begal sengaja dibiarkan kabur** ke pinggiran kota sebagai pembawa peringatan bagi kelompoknya bahwa ada sosok pemburu di malam hari. Saat menatap arah larinya, **naluri energi gelap** MC terpicu (bau sangat busuk ke arah markas begal). Setelahnya, MC **mengantar perempuan itu sampai ke kosnya (±50 meter lagi)** sambil mengobrol sepanjang jalan.
   - **Adegan 8 (Luar Markas Begal)**: Menghadapi kelompok penjaga begal manusia sebelum masuk ke inti markas.
   - **Adegan 9 (Klimaks / Final Boss — Dalam Markas Begal)**: Salah satu begal ternyata **monster berakal kelas menengah lv 3**. Ia menyamar untuk memperburuk moral manusia, memanfaatkan begal demi pasokan korban, sekaligus membentuk aliansi yang kelak dimangsa satu per satu demi naik level (*farming* makanan/EXP). Merasakan kekuatan cahaya MC, ia melepas penyamaran menjadi wujud monster dan **membunuh beberapa begal**—**karena MC belum mengaktifkan mode Knight**, para begal yang selamat hanya melihat rekan mereka "lenyap" sementara kawan-kawannya tercabik kekuatan tak terlihat, lalu kabur ketakutan *(pasca kejadian, TKP langsung dibersihkan tim pemerintah dan para begal mabuk itu difitnah sebagai orang gila)*. **MC baru bertransformasi ke mode Knight setelah para begal yang selamat kabur (>25 m)**. **Tanpa menyinggung siklus 700 tahun**, monster itu berujar bahwa *"akhirnya sang sosok yang dijanjikan itu datang"* beserta dialog berniat membunuh MC sebelum bertarung.
   - **Adegan 10 (Hook Penutup)**: Dalam **momen hening (*silent grief*)** tanpa dialog pemicu seusai membunuh monster berakal pertamanya, MC terdiam lalu membuka **liontin** berisi foto dirinya & pacarnya—**yang sosok MC-nya sudah memudar sejak kontrak aktif (~21 bulan lalu)**, namun tetap ia bawa sebagai pengingat satu-satunya alasan ia bertahan. Ingatan itu memantik kilas balik seperti rekaman **berita Raja Ampat** sebagai alasan batin mengapa ia terus berburu.
2. **Chapter-Chapter Sebelum *"Ayah"***: Eskalasi konflik malam hari & jaringan penguasa/antek yang menutupi tragedi; **kematian ibu & pacar MC** diungkap bertahap.
3. **Titik Balik (Kekalahan Telak — Chapter sebelum *"Ayah"*)**: MC mengalami **kekalahan telak** saat **bertarung melawan Guardian Knight** yang menjaga **Kitab 1 dan 2** (keduanya berada di satu tempat). Pertarungan ini sekaligus menjadi **ujian/tes** untuk membuktikan apakah MC benar-benar sang Mesias. Secara potensi, **kekuatan Knight MC jauh melampaui Guardian Knight**, namun ia kalah telak karena **belum mampu memaksimalkan kekuatannya**.
4. **Chapter Khusus — Origin Story MC (Judul: *"Ayah"*)**: Ditampilkan **tepat setelah kekalahan telak MC**. **Berfokus khusus pada peran ayah dan penemuan kekuatan MC** (orang biasa, bukan korban eksperimen)—tanpa mengulang eksposisi panjang kematian ibu.
5. **Pasca Chapter "Ayah"**: **Guardian Knight** penjaga Kitab 1 dan 2 akan **membantu MC mencari Kitab ke-3**.

## 4. Arah & Ide Opsional (Belum Final — Jangan Dianggap Canon)
- *Environmental storytelling*: poster **"ORANG HILANG"**, siaran radio/berita soal lonjakan kasus orang hilang & konflik tambang nikel di Raja Ampat.
- *Pemicu trauma / foreshadowing*: detail kecil sebelum Chapter Origin (misalnya benda kenangan, tanggal 2 bulan sebelum pernikahan, atau berita Raja Ampat) yang tidak langsung membocorkan kematian pacar MC sebelum momen pengungkapan.
- *Eskalasi antagonis*: jaringan pemimpin/antek yang menutupi tragedi Raja Ampat dan mengatur ketidakterlihatan monster, atau manusia lain yang juga bisa melihat/memanfaatkan monster.
- *Pemicu origin*: musuh yang mengalahkan MC mengenali kekuatan Knight milik MC.
- *Safe zone / hub*: tempat singgah malam (misalnya angkringan) untuk dialog lanjutan & NPC yang pernah diselamatkan.

## 5. Aturan Menulis Skenario Baru
- Jaga konsistensi bahwa **manusia biasa tidak dapat melihat monster**.
- Jaga nada bicara `Player` yang singkat, tenang, dan misterius pada arc awal (sebelum Chapter Origin).
- Sampaikan referensi religi/sejarah secara **simbolik & mitologis (tidak literal)**—tanpa menyebut nama kitab suci atau tokoh agama nyata secara eksplisit—agar pemain yang jeli menangkap sendiri kemiripannya.
- Selaraskan dengan aturan 1 misteri besar + chapter episodik agar mudah diperluas jangka panjang.
- Setiap kali keputusan cerita baru dikunci bersama user, perbarui bagian Canon di file ini.
