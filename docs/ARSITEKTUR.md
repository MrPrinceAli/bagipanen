# BagiPanen — Arsitektur Sistem

Dokumen ini menjelaskan BagiPanen sebagaimana ia benar-benar terbangun, bukan sebagaimana ia direncanakan. Isinya dibaca langsung dari kode pada 17 November 2026. Kalau ada yang berbeda antara dokumen ini dan [docs/PRD.md](PRD.md), kodelah yang menang — PRD ditulis 30 September, sebelum satu baris pun ada.

Ditulis untuk orang yang mau paham keseluruhan sistem: apa yang dibangun, kenapa dibangun begitu, dan di mana letaknya di repo.

**Tautan cepat:** [bagipanen.ai.id](https://bagipanen.ai.id) · [docs/decisions.md](decisions.md) (catatan keputusan per gelombang) · [docs/erc8004-notes.md](erc8004-notes.md) (riset registri) · [README.md](../README.md) (cara menjalankan)

---

## 1. Masalah yang dikejar

Di Indonesia ada sekitar 17,25 juta petani gurem (BPS, Sensus Pertanian 2023) — petani yang menguasai lahan sangat sempit. Kredit pertanian cuma 7,12% dari total kredit perbankan (OJK), dan menurut Bank Dunia sekitar 90% petani tidak punya sertifikat tanah, jadi tidak punya agunan.

Akibatnya muncul **ijon**: petani menjual panen yang belum ada kepada satu tengkulak, dengan harga di bawah pasar, sebelum tanam. Petani dapat uang hari ini, tengkulak dapat selisihnya. Dan kalau panen gagal, petani menanggungnya sendirian — utangnya tetap ada.

BagiPanen mengganti satu tengkulak itu dengan banyak investor, tanpa agunan, dan risikonya dibagi. Dua masalah kepercayaan yang harus dipecahkan supaya itu mungkin:

1. **Investor tidak bisa melihat lahan.** Bagaimana dia tahu uangnya benar dipakai menanam? → diselesaikan oleh **agen AI verifikator** yang menilai foto bukti dan menulis putusannya onchain.
2. **Petani tanpa agunan tidak punya riwayat kredit.** → diselesaikan oleh **Rapor Petani**, riwayat onchain yang terbentuk sendiri dari musim ke musim.

---

## 2. Gambaran besar

Tiga bagian yang berdiri sendiri, bertemu di chain:

```
┌─────────────────────┐     ┌──────────────────────┐     ┌─────────────────────┐
│  web/  (Next.js)    │     │  BSC Testnet (97)    │     │  agent/  (Node.js)  │
│  Vercel             │     │                      │     │  GitLab CI          │
│                     │     │  CampaignFactory     │     │                     │
│  - 14 halaman       │◄───►│  HarvestCampaign ×N  │◄───►│  pipeline 7 langkah │
│  - 6 API route      │     │  ReputationBook      │     │  baca ProofSubmitted│
│  - wagmi/RainbowKit │     │  ReservePool         │     │  tulis recordVerdict│
│  - indeks log       │     │  MockUSDT            │     │                     │
└──────────┬──────────┘     └──────────────────────┘     └──────────┬──────────┘
           │                           ▲                            │
           │                           │ ownerOf(2544)              │
           │                ┌──────────┴───────────┐                │
           │                │  ERC-8004 (resmi)    │                │
           │                │  IdentityRegistry    │                │
           │                │  ReputationRegistry  │                │
           │                └──────────────────────┘                │
           │                                                        │
           └──────────────► IPFS / Pinata ◄────────────────────────┘
                    (foto bukti, JSON putusan, metadata)
                                   │
                      Gemini (vision) · Open-Meteo (cuaca)
```

Yang penting dari gambar itu: **web dan agen tidak pernah saling bicara langsung.** Keduanya hanya membaca dan menulis ke chain. Kalau web mati, agen tetap bekerja. Kalau agen mati, web tetap menampilkan keadaan sebenarnya. Satu-satunya pengecualian adalah `/api/agent-wake`, dan itu cuma memicu, bukan memerintah — penjelasannya di §7.

### Pilihan teknologi dan alasannya

| Lapisan | Pilihan | Kenapa |
|---|---|---|
| Chain | BNB Smart Chain Testnet (97) | gas murah, blok ±0,45 detik, dan ERC-8004 sudah ada registri resminya di sini |
| Kontrak | Solidity 0.8.24 + OpenZeppelin v5, Foundry | `forge test` cepat, dan OZ v5 sudah pakai `Ownable(msg.sender)` eksplisit |
| Stablecoin | MockUSDT, 18 desimal | token demo; `mint` terbuka maks 10.000 per panggilan |
| Web | Next.js App Router, React, Tailwind, wagmi v2 + RainbowKit | Vercel gratis, dan wagmi menangani MetaMask + connector buatan sendiri |
| Agen | Node.js 20 + TypeScript + viem | satu proses, bisa jalan di laptop maupun GitLab CI tanpa perubahan |
| Penilaian foto | Gemini Flash (vision), `responseSchema` | paket gratis, output JSON terstruktur |
| Cuaca | Open-Meteo | gratis, tanpa API key |
| Penyimpanan | IPFS lewat Pinata | foto dan putusan harus bisa diperiksa siapa saja |
| Identitas agen | ERC-8004 IdentityRegistry resmi BNB | agen jadi entitas publik, bukan wallet anonim |

Semua layanan dipilih dengan satu syarat: gratis. Ini proyek hackathon, bukan produk komersial.

---

## 3. Aktor dan peran

Peran tidak disimpan di database. Ia **dihitung dari alamat wallet**, langsung dari chain ([web/lib/role.ts:57-61](../web/lib/role.ts#L57-L61)):

```
admin     → alamat == factory.owner()
koperasi  → factory.isCooperative(alamat)
petani    → factory.farmerCooperative(alamat) != 0x0
agen      → alamat == factory.agentWallet
investor  → semua sisanya
```

Urutannya penting: pengecekan berhenti di yang pertama cocok. Dan karena investor adalah **default**, siapa pun dengan dompet biasa otomatis bisa jadi investor — tanpa pendaftaran, tanpa whitelist, tanpa izin. Itu bukan kebetulan, itu intinya.

Kontraknya menjaga agar satu wallet hanya punya satu peran, lewat `_hasRole` ([CampaignFactory.sol:175-177](../contracts/src/CampaignFactory.sol#L175-L177)). Mendaftarkan koperasi yang sudah jadi petani akan revert `RoleConflict`.

| Peran | Siapa | Boleh apa |
|---|---|---|
| Admin | pemilik factory | daftarkan koperasi, setujui/tolak kampanye, putuskan sengketa, tandai gagal panen/gagal bayar, salurkan dana cadangan |
| Koperasi | lembaga lokal, didaftarkan admin | daftarkan petani, jadi kunci kedua pencairan, nilai kinerja agen di ERC-8004 |
| Petani | didaftarkan koperasi | ajukan kampanye, kirim foto bukti, setorkan hasil panen |
| Agen AI | wallet independen, pemilik NFT ERC-8004 #2544 | tulis putusan satu kali per bukti |
| Investor | siapa saja | danai, klaim |

Agen **wajib independen**. `setAgent` menolak kalau wallet agen adalah admin, koperasi, atau petani ([CampaignFactory.sol:133-139](../contracts/src/CampaignFactory.sol#L133-L139)), dan juga menolak kalau wallet itu bukan pemilik `agentId` di registri. Jadi kunci AI tidak bisa dipegang orang yang punya kepentingan di kampanye.

---

## 4. Kontrak

Tujuh berkas, 957 baris, 90 test Foundry.

```
contracts/src/
├── CampaignFactory.sol    193  registri peran, pembuat kampanye, konfigurasi agen
├── CampaignDeployer.sol    26  pembantu deploy (alasannya: EIP-170)
├── HarvestCampaign.sol    516  satu kampanye: escrow + token porsi + milestone + bagi hasil
├── ReputationBook.sol      86  Rapor Petani + statistik agen
├── ReservePool.sol         53  dana cadangan 5%
├── MockUSDT.sol            18  stablecoin demo
├── MockAgentIdentity.sol   23  cadangan kalau registri resmi tidak dipakai
└── interfaces/IBagiPanen.sol   antarmuka antarkontrak (hindari import melingkar)
```

### 4.1 CampaignFactory — satu pintu masuk

Factory adalah sumber kebenaran untuk pertanyaan "siapa kamu" dan "apakah kontrak ini resmi". Semua kontrak lain bertanya ke sini.

`createCampaign` memeriksa berurutan: pemanggil petani terdaftar → modul sudah terhubung → petani tidak diblokir → parameter valid. Validasinya ketat: komoditas tidak boleh kosong, target bukan nol, tanggal panen harus di masa depan, jumlah milestone 1–10, dan **bobot milestone harus berjumlah tepat 10.000 bps** ([CampaignFactory.sol:179-192](../contracts/src/CampaignFactory.sol#L179-L192)). Tidak ada ruang untuk kampanye yang bobotnya tidak genap 100%.

Kenapa ada `CampaignDeployer` terpisah? Karena `CampaignFactory` perlu memuat bytecode `HarvestCampaign` untuk bisa men-deploy-nya, dan itu membuat runtime factory melewati **batas EIP-170 sebesar 24.576 byte**. Jadi bytecode itu dipindahkan ke kontrak pembantu yang dibuat otomatis di constructor factory, dan hanya bisa dipanggil oleh factory itu ([CampaignDeployer.sol](../contracts/src/CampaignDeployer.sol)). Ini murni kendala teknis, bukan keputusan desain.

### 4.2 HarvestCampaign — jantungnya

Satu kontrak per kampanye. Dan kontrak itu **sendirinya adalah token ERC-20**, dengan simbol `BPS-<id>`.

Kenapa begitu? Karena porsi investor harus bisa dihitung ulang kapan saja oleh siapa saja. Saat investor mendanai 360 mUSDT, dia langsung menerima 360 token BPS (`_mint`, rasio 1:1). Pembagian hasil nanti cuma perlu `balanceOf(investor) / totalSharesAtSettle` — tidak perlu daftar investor, tidak perlu loop, tidak ada batas jumlah investor, dan tidak ada risiko gas habis saat membagi.

Tapi tokennya **tidak bisa dipindahtangankan**. `transfer` dan `transferFrom` di-override jadi `revert NonTransferable()` ([HarvestCampaign.sol:457-463](../contracts/src/HarvestCampaign.sol#L457-L463)). Alasannya: ini MVP, dan pasar sekunder membuka masalah hukum sekuritas yang tidak mau disentuh dulu. `_mint` dan `_burn` internal tetap jalan, jadi pendanaan dan refund tidak terganggu.

**Mesin status kampanye** (enum `Status`):

```
                    ┌──────────────────────── admin reject ──────┐
                    │                                            ▼
  Draft ──admin approve──► Funding ──terkumpul 100%──► Active  Cancelled
                              │
                              ├── lewat tenggat ──► Failed (Funding) ──► refund()
                              │
                            Active ──semua milestone cair + depositHarvest──► Harvested ──► claim()
                              │
                              ├── admin markFailed ──► Failed (Crop) ──► claim()
                              └── admin markDefault ──► Defaulted ──► claim()
                                  (hanya setelah panen + 30 hari)
```

`Failed` punya dua rasa, dibedakan oleh `failType`, dan perbedaannya besar:

- `FailType.Funding` — dana tidak terkumpul sampai tenggat. Investor memanggil `refund()`, uangnya kembali **utuh** 1:1, token BPS-nya dibakar.
- `FailType.Crop` — gagal panen setelah dana jalan. Investor memanggil `claim()`, dan yang dibagi adalah **sisa escrow** yang belum dicairkan ke petani, pro-rata.

Dua jalur ini tidak boleh tertukar: `refund()` hanya menerima `FailType.Funding`, `claim()` hanya menerima `Harvested`/`Crop`/`Defaulted`.

### 4.3 Pencairan dua kunci

Ini bagian paling inti dari produk. Dana tidak cair ke petani sekaligus. Ia dipotong per milestone (umumnya 40% Tanam, 35% Tumbuh, 25% Pra-panen), dan setiap potongan butuh **dua persetujuan yang berdiri sendiri**.

Status satu milestone (enum `MStatus`):

```
  Pending ──petani submitProof──► ProofSubmitted
                                      │
                      ┌───────────────┴────────────────┐
              agen recordVerdict              koperasi verifierDecision
                      │                                │
                      ▼                                │
                  AIReviewed ◄───────────────────────────┘
                      │
            keduanya sudah memutus? (_tryResolve)
                      │
      ┌───────────────┼────────────────────┐
  keduanya setuju   tidak setuju,       tidak setuju,
      │             percobaan < 3       percobaan == 3
      ▼                  ▼                   ▼
   Released          Rejected            Disputed
  (dana cair)     (boleh kirim ulang)   (admin resolveDispute)
```

Urutannya bebas. Agen bisa dulu, koperasi bisa dulu. Yang menentukan adalah `_tryResolve`, yang dipanggil setiap kali salah satu memutus dan langsung keluar kalau yang lain belum ([HarvestCampaign.sol:469-480](../contracts/src/HarvestCampaign.sol#L469-L480)):

```solidity
if (!m.aiDecided || !m.verifierDecided) return;
if (m.aiApproved && m.verifierApproved) { _release(m, idx); }
else if (m.attempts >= MAX_ATTEMPTS)    { m.status = Disputed; }
else                                     { m.status = Rejected; }
```

Jadi: **dana cair hanya kalau AI setuju DAN koperasi setuju.** Satu suara tidak cukup. Dan kalau sudah tiga kali ditolak, kasusnya naik ke admin — bukan macet selamanya.

Ada satu detail kecil yang menyelamatkan dari debu pembulatan. Milestone terakhir tidak menghitung dari bps, tapi mengambil seluruh sisa ([HarvestCampaign.sol:482-491](../contracts/src/HarvestCampaign.sol#L482-L491)):

```solidity
uint256 amount = idx == milestones.length - 1
    ? raisedAmount - totalReleased      // sisa, apa pun nilainya
    : raisedAmount * m.bps / BPS;
```

Tanpa ini, bobot seperti 3333/3333/3334 akan meninggalkan beberapa wei terkunci di kontrak selamanya. Ada test khusus untuk ini di `Rounding.t.sol`.

Satu lagi: saat petani mengirim ulang bukti, semua jejak putusan sebelumnya **dibersihkan** — `aiDecided`, `aiApproved`, `aiReasonCID`, `verifierDecided`, `verifierApproved` direset ([HarvestCampaign.sol:281-289](../contracts/src/HarvestCampaign.sol#L281-L289)). Tanpa reset ini, percobaan baru akan mewarisi persetujuan lama dan dana bisa cair tanpa ada yang menilai foto yang baru.

### 4.4 Matematika uang

Satu aturan yang memutuskan semuanya: **modal investor kembali lebih dulu, keuntungan dibagi setelahnya.**

`depositHarvest(amount, cid)` ([HarvestCampaign.sol:341-372](../contracts/src/HarvestCampaign.sol#L341-L372)):

```
profit = amount >= raisedAmount ? amount - raisedAmount : 0

farmerShare  = profit × 55%   → langsung ditransfer ke petani
reserveShare = profit ×  5%   → langsung ditransfer ke ReservePool
investorPool = amount − farmerShare − reserveShare   ← sisanya, bukan hitungan terpisah
```

Perhatikan baris terakhir. Bagian investor **tidak** dihitung sebagai `raisedAmount + profit × 40%`. Ia adalah **sisa pembagian**. Konsekuensinya penting dan sengaja:

- Kalau panen **untung**, investor dapat modal + 40% keuntungan.
- Kalau panen **di bawah modal** (`amount < raisedAmount`), `profit` = 0, petani dan cadangan dapat **nol**, dan `investorPool` = seluruh `amount`. Petani tidak mengambil sepeser pun sebelum investor utuh.

Contoh, kampanye 1.000 mUSDT dengan panen 1.650:

| | Jumlah |
|---|---|
| Modal terkumpul | 1.000 |
| Panen disetorkan | 1.650 |
| Keuntungan | 650 |
| → Petani (55%) | 357,50 |
| → Cadangan (5%) | 32,50 |
| → Pool investor (sisa) | 1.260,00 (modal 1.000 + 260) |

Dan di sinilah 5% itu masuk akal: **ia yang membayar investor saat panen gagal.** Admin menyalurkannya lewat `ReservePool.compensate()`, yang mentransfer mUSDT ke kampanye lalu memanggil `addCompensation()`. Karena itu `claim()` dibuat **kumulatif**, bukan sekali-habis ([HarvestCampaign.sol:416-421](../contracts/src/HarvestCampaign.sol#L416-L421)):

```solidity
uint256 owed = investorPool * balanceOf(investor) / totalSharesAtSettle;
return owed - paidOut[investor];
```

Investor yang sudah mengklaim sebelum kompensasi masuk tetap bisa mengklaim tambahannya. Tanpa pola `paidOut` ini, kompensasi yang datang belakangan akan hangus bagi mereka yang klaim lebih awal.

`totalSharesAtSettle` dibekukan pada saat penyelesaian (`totalSupply()` saat itu). Kalau tidak dibekukan, pembagian bisa bergeser kalau pasokan token berubah setelahnya.

### 4.5 ReservePool — admin tidak bisa menarik uang

53 baris, dan satu hal yang tidak ada di dalamnya adalah fungsi `withdraw`.

Satu-satunya jalan keluar dana adalah `compensate(campaign, amount)`, dan itu memeriksa `factory.isCampaign(campaign)` lebih dulu ([ReservePool.sol:41-49](../contracts/src/ReservePool.sol#L41-L49)). Admin bisa memilih kampanye mana yang dikompensasi, tapi **tidak bisa mengirim dana ke alamat mana pun di luar kampanye resmi** — termasuk alamatnya sendiri. Batas itu ada di kode, bukan di janji.

### 4.6 ReputationBook — Rapor Petani

Hanya bisa ditulis oleh kampanye resmi, dijaga modifier `onlyCampaign` yang bertanya `factory.isCampaign(msg.sender)` ([ReputationBook.sol:33-36](../contracts/src/ReputationBook.sol#L33-L36)). Jadi tidak ada yang bisa memalsukan reputasi dari luar — tidak admin, tidak petani, tidak agen.

Yang dicatat per petani:

| Field | Ditulis saat |
|---|---|
| `campaignsFunded` | pendanaan penuh |
| `harvestsCompleted` | `depositHarvest` |
| `onTimeHarvests` | panen dalam 7 hari dari perkiraan (`ON_TIME_WINDOW`) |
| `cropFailures` | admin `markFailed` |
| `defaults` | admin `markDefault` |
| `totalReported` / `totalEstimated` | tiap panen — selisihnya menunjukkan akurasi perkiraan petani |

Ini riwayat kredit alternatif yang terbentuk sendiri. Petani yang menyelesaikan tiga musim punya tiga catatan yang tidak bisa dihapus, dan itu bisa dia bawa ke pendanaan berikutnya. Yang menggantikan agunan bukan janji, melainkan rekam jejak.

Satu konsekuensi nyata: `isBlocked()` mengembalikan true kalau `defaults > 0`, dan `createCampaign` menolak petani yang diblokir. Gagal bayar menutup pintu untuk kampanye baru — tapi gagal **panen** tidak. Bedanya besar dan sengaja: cuaca buruk bukan kesalahan petani, kabur dengan uang investor iya.

Kontrak yang sama juga menyimpan **statistik agen**: `verdicts`, `approvals`, `rejections`, dan `overturned`. Yang terakhir itu paling jujur — ia bertambah hanya saat admin memutuskan **berlawanan** dengan putusan AI ([HarvestCampaign.sol:327](../contracts/src/HarvestCampaign.sol#L327)). Jadi akurasi agen bisa diperiksa publik, bukan diklaim.

---

## 5. Agen AI verifikator

```
agent/src/
├── index.ts       195  loop/--once, retry, cold start, antrean tertunda
├── pipeline.ts    119  pipeline 7 langkah untuk satu bukti
├── chain.ts       204  baca kontrak, baca log, tulis putusan
├── vision.ts      254  adapter Gemini + MockVision, skema, fallback model
├── verdict.ts     104  ATURAN KEPUTUSAN + dokumen putusan
├── exif.ts         86  GPS & tanggal, haversine
├── weather.ts     100  Open-Meteo
├── state.ts       161  state.json, seen-hashes.json, deferred.json
├── ipfs.ts         84  Pinata / folder lokal, SHA-256
├── adapters.ts     28  pilih adapter dari APP_MODE
├── config.ts      118  env, validasi
└── log.ts          48  log berwarna
```

### 5.1 Pipeline tujuh langkah

Satu event `ProofSubmitted` masuk, satu putusan onchain keluar ([agent/src/pipeline.ts](../agent/src/pipeline.ts)):

| # | Langkah | Yang terjadi |
|---|---|---|
| 1 | Konteks | baca `getSummary()` + `getMilestones()`; cek bukti masih relevan |
| 2 | Unduh foto | ambil dari IPFS, hitung SHA-256 |
| 3 | Cek duplikat | hash pernah dipakai di kampanye/milestone lain? |
| 4 | EXIF | GPS ≤ 2 km dari lahan, tanggal ≤ 7 hari dari waktu kirim |
| 5 | Cuaca | Open-Meteo, 14 hari lalu + 7 hari prakiraan |
| 6 | Nilai foto | Gemini vision, output JSON terstruktur |
| 7 | Putusan | JSON → IPFS → `recordVerdict(ok, reasonCID)` |

Cuaca (5) sengaja diambil **bersamaan** dengan unduhan foto (2), tidak berurutan, supaya putusan lebih cepat. `weatherPromise.catch(() => {})` dipasang agar tidak jadi unhandled rejection sebelum di-`await`.

### 5.2 Aturan keputusan — satu baris yang menentukan segalanya

[agent/src/verdict.ts:17-18](../agent/src/verdict.ts#L17-L18):

```
approved = is_farm_photo && commodity_match && stage_match && confidence >= 0.70
           && exif.status != "mismatch" && !duplicate
```

Enam syarat, semua harus benar. Tiga yang pertama dari Gemini, tiga sisanya dari pemeriksaan deterministik yang tidak melibatkan AI sama sekali.

**Tiga hal yang penting untuk tidak salah paham:**

**Cuaca bukan penentu.** Ia tidak ada di aturan di atas. Open-Meteo hanya masuk sebagai konteks di prompt Gemini dan sebagai catatan di ringkasan UI ("Ada peringatan hujan ekstrem di sekitar lahan"). Hujan 300 mm tidak pernah menolak bukti. Ini sengaja — hujan ekstrem adalah informasi untuk manusia, bukan alasan menahan dana petani.

**SHA-256 tidak mendeteksi gambar hasil AI.** Ia mendeteksi **foto yang sama persis dipakai dua kali**. Satu pixel berubah, hash-nya beda total. Tidak ada deteksi gambar generatif di pipeline ini.

**EXIF hilang tidak menolak.** Tiga status di [agent/src/exif.ts:56-90](../agent/src/exif.ts#L56-L90):

- `missing` — tidak ada GPS maupun tanggal → dicatat, **tidak ditolak**
- `mismatch` — ada tapi di luar batas → **ditolak**
- `ok` — cocok, atau hanya satu yang ada dan cocok

Kenapa `missing` tidak ditolak? Karena banyak aplikasi kamera dan hampir semua platform chat membuang EXIF. Menolak foto tanpa EXIF berarti menolak sebagian besar petani sungguhan. Yang ditolak adalah EXIF yang **ada dan membuktikan ketidaksesuaian** — foto dari 50 km jauhnya, atau foto dari tiga bulan lalu. Jarak dihitung dengan haversine, radius bumi 6371,0088 km.

### 5.3 Gemini, dan apa yang terjadi saat ia gagal

Paket gratis Gemini sering 503 (sibuk) atau 429 (kuota habis). Jadi agen punya tiga lapis pertahanan ([agent/src/vision.ts](../agent/src/vision.ts)):

1. **Rantai model.** `gemini-3.8-flash` utama, lalu `3.6` → `3.7` → `3.5` sebagai cadangan. `tryModels` mencoba berurutan sampai ada yang menjawab.
2. **Cooldown kuota.** Model yang kena 429 dilewati 10 menit (`quotaCooldown`), supaya tiap bukti tidak membuang ±3 detik ke model yang pasti menolak. Kalau *semua* sedang dilewati, semuanya tetap dicoba — lebih baik lambat daripada tidak jalan.
3. **Timeout** 45 detik per panggilan.

Output dipaksa lewat `responseSchema` Gemini dengan 10 field wajib, `temperature: 0.2`. Lalu `normalizeVision()` membersihkannya lagi: boolean yang bukan `true` dianggap false, `confidence` dijepit ke 0–1, `plant_condition` yang tak dikenal jatuh ke `"buruk"`. Jadi kalau model mengarang bentuk output, pipeline tidak pecah — dan default-nya selalu yang paling konservatif.

Di mode lokal, Gemini diganti **MockVision**: menyetujui semuanya, kecuali nama file mengandung "salah" atau "tolak". Formatnya identik, jadi pipeline tidak tahu bedanya. Ini yang membuat alur penolakan bisa diuji tanpa internet dan tanpa kuota.

### 5.4 Idempotensi — kenapa agen tidak pernah menulis dua kali

Agen berjalan berulang, bisa dibangunkan mendadak, dan kadang mulai tanpa state. Jadi `pendingReason()` memeriksa tujuh hal sebelum apa pun dikerjakan ([agent/src/pipeline.ts:29-40](../agent/src/pipeline.ts#L29-L40)): milestone ada, status kampanye masih Active, `currentMilestone` masih di indeks itu, nomor percobaan masih sama, belum diputus agen, status masih `ProofSubmitted`, dan CID di kontrak masih sama.

Dan pemeriksaan ini dijalankan **dua kali** — sekali di awal, sekali lagi tepat sebelum `recordVerdict`. Di antara keduanya ada panggilan Gemini yang bisa makan 45 detik, dan dalam jeda itu koperasi bisa sudah memutus, petani bisa sudah kirim ulang. Pemeriksaan kedua itu yang mencegah agen menimpa keadaan yang sudah berubah.

Tiga berkas state di `agent/data/`, semua ditulis atomik (tulis ke `.tmp` lalu rename) supaya tidak korup kalau proses mati di tengah:

| Berkas | Isi | Fungsi |
|---|---|---|
| `state.json` | `chainId`, `factory`, `genesisHash`, `lastBlock` | sampai mana log sudah dibaca |
| `seen-hashes.json` | SHA-256 → daftar pemakaian | deteksi foto daur ulang |
| `deferred.json` | bukti yang gagal + jadwal ulang | milestone tidak macet tanpa putusan |

`state.json` menyimpan `genesisHash` karena kalau chain lokal di-restart, hash genesis-nya berubah — dan state lama jadi tidak sahih. Agen mendeteksinya lalu membuang semuanya dan mulai ulang, bukan membaca blok yang tidak ada hubungannya.

**Cold start** menyelesaikan masalah khusus. Runner GitLab CI kadang mulai tanpa cache. Kalau agen lalu membaca ulang semua bukti dari awal, ia akan memanggil Gemini puluhan kali dan mencoba menulis putusan untuk milestone yang sudah lama selesai. `rememberIfDecided()` menanganinya: untuk bukti yang sudah diputus, ia **hanya mengunduh foto dan menyimpan sidik jarinya**, tanpa memanggil Gemini dan tanpa transaksi ([agent/src/index.ts:99-109](../agent/src/index.ts#L99-L109)). Deteksi duplikat tetap bekerja, biaya nol.

**Kegagalan** ditangani bertingkat: 3 percobaan dengan jeda 15 detik → kalau masih gagal, masuk `deferred.json` dengan jeda bertambah. Tapi kalau kontraknya yang **revert**, bukti langsung dibuang dari antrean — revert berarti keadaan sudah berubah, mengulang tidak ada gunanya (`isContractRevert`).

---

## 6. ERC-8004 — identitas dan reputasi agen

Spesifikasi ERC-8004 punya tiga registri. BagiPanen memakai **dua**, dan jujur bahwa yang ketiga belum.

| Registri | Alamat (BSC testnet) | Status |
|---|---|---|
| IdentityRegistry | `0x8004A818BFB912233c491871b3d84c89A494BD9e` | **dipakai** |
| ReputationRegistry | `0x8004B663056A597Dffe9eCcC1965A193B7388713` | **dipakai** sejak 3 Okt 2026 |
| ValidationRegistry | — | belum; ada di roadmap |

Alamat-alamat ini diverifikasi dari tiga sumber yang berdiri sendiri — SDK resmi BNB Chain, repo kontrak tim ERC-8004, dan pembacaan langsung di chain — bukan dari satu blog. Rinciannya di [docs/erc8004-notes.md](erc8004-notes.md).

**Identitas.** Agen BagiPanen adalah NFT `#2544` di registri resmi, dan pemiliknya wallet agen `0x0837FE45…6022`. Kontraknya memeriksa ini lewat ERC-721 biasa ([CampaignFactory.sol:145-152](../contracts/src/CampaignFactory.sol#L145-L152)):

```solidity
function isAgent(address a) external view returns (bool) {
    if (a == address(0) || a != agentWallet) return false;
    try IAgentIdentity(identityRegistry).ownerOf(agentId) returns (address o) {
        return o == a;
    } catch { return false; }
}
```

Dua hal yang perlu dicatat. Pertama, cuma `ownerOf` yang dipakai — fungsi ERC-721 standar, tidak ada ketergantungan pada ABI eksperimental yang bisa berubah. Kedua, `try/catch`-nya penting: kalau registri di-upgrade dan panggilannya gagal, `isAgent` mengembalikan false dan pencairan terhenti. Ia tidak pernah membuka pintu karena ragu.

Artinya kunci AI bukan "wallet acak milik tim". Ia identitas publik yang terdaftar, bisa diperiksa siapa saja, dan bisa dicabut.

**Reputasi.** Setelah agen dan koperasi sama-sama memutus satu milestone, koperasi menilai agennya di registri resmi:

```
giveFeedback(2544, 100 atau 0, 0, "verdictAgreement", "<kampanye>:m<tahap>:a<percobaan>", "", "ipfs://<berkas>", 0x0)
```

100 kalau sepakat dengan putusan agen, 0 kalau tidak. Karena nilainya 0 atau 100, `getSummary` langsung terbaca sebagai **persentase kesepakatan**. Spesifikasinya menolak self-feedback (`"Self-feedback not allowed"`), jadi agen tidak bisa menilai dirinya sendiri — sudah diuji dengan `estimateGas`.

Halaman `/agent` memanggil `getSummary` **hanya untuk koperasi terdaftar**, karena registri publik bisa diisi siapa saja. Tanpa filter itu, angka reputasi bisa dicemari pihak luar.

---

## 7. Web

Next.js App Router di Vercel. 87 berkas TypeScript, 14 halaman, 6 API route.

| Halaman | Isi |
|---|---|
| `/` | beranda: masalah, cara kerja, etalase proyek |
| `/proyek` | daftar semua proyek |
| `/campaign/[address]` | satu proyek: linimasa, aktivitas, panel sesuai peran |
| `/create` | pengajuan kampanye (petani) |
| `/dashboard` | portofolio investor |
| `/petani`, `/petani/[address]` | Rapor Petani |
| `/koperasi` | panel koperasi |
| `/admin` | persetujuan, sengketa, dana cadangan |
| `/agent` | kartu agen, statistik, putusan, reputasi ERC-8004 |
| `/transparansi` | semua alamat kontrak & tautan explorer |
| `/masuk` | mode demo juri |
| `/coba`, `/faq` | panduan & tanya-jawab |

**Panel ditentukan peran, bukan menu.** Di `/campaign/[address]`, komponen yang muncul dipilih dari kombinasi peran + status + status milestone ([web/components/campaign/panels.tsx:57-73](../web/components/campaign/panels.tsx#L57-L73)). Investor melihat tombol Danai, petani melihat unggah bukti, koperasi melihat tombol putusan — dari URL yang sama. Tidak ada halaman terpisah per peran, dan tidak ada menu yang bisa salah klik.

### 7.1 Indeks log — masalah yang paling banyak makan waktu

Ini bagian yang paling tidak terduga dari proyek ini, dan ceritanya pantas dicatat.

BagiPanen butuh riwayat event: siapa mendanai, kapan putusan ditulis, tahap mana yang cair. Itu artinya `eth_getLogs`. Dan di BSC testnet, `eth_getLogs` adalah medan perang:

- **RPC resmi BNB** menolak `getLogs` sama sekali — "limit exceeded", bahkan untuk 10 blok.
- **publicnode** cepat dan mengizinkan 50.000 blok, tapi hanya menyimpan log ±2 hari, dan untuk blok yang lebih tua ia mengembalikan `[]` **tanpa galat**. Ini jenis kegagalan terburuk: data hilang diam-diam. Ia juga menolak filter berisi lebih dari 9 alamat.
- **Sentio** turun berkali-kali: 50.000 → 5.000 → 1.000 blok per panggilan, plus pembatasan frekuensi (429).
- **NodeReal** kunci publiknya sering habis kuota.

Solusinya berlapis ([web/lib/logScan.ts](../web/lib/logScan.ts)):

1. **Penyedia dipilih menurut umur rentang.** Rentang baru (< 250.000 blok, ±30 jam) → publicnode dulu, karena cepat. Rentang lama → **hanya** penyedia berriwayat lengkap, supaya log lama tidak hilang tanpa suara.
2. **Rentang per panggilan adaptif** — batasnya dibaca dari pesan galat dan dipakai di panggilan berikutnya.
3. **Alamat dipecah per 8** untuk publicnode.
4. **429 dicoba ulang** dengan jeda sebelum pindah penyedia.

Di atas itu ada dua lapis lagi:

- **Snapshot** (`web/data/log-snapshot.json`) — log lama yang sudah pasti, diperbarui berkala oleh workflow `log-snapshot.yml`. Riwayat lama tidak perlu dipindai lagi.
- **`/api/logs`** — server menggabungkan snapshot + pemindaian blok sesudahnya, menyimpannya di memori instance (`warm`), dan memindai ulang 40 blok terakhir tiap putaran untuk menangkap reorg. Hasilnya di-cache CDN Vercel 15 detik, jadi semua pengunjung berbagi satu pembacaan.

Browser lalu memakai `/api/logs` lewat transport viem buatan sendiri, dengan TTL 8 detik supaya semua komponen di satu halaman berbagi satu respons ([web/lib/logs.ts](../web/lib/logs.ts)). Kalau `/api/logs` gagal, browser jatuh ke `scanDirect` — lebih lambat, tapi tetap jalan.

Kunci RPC berbayar (`LOGS_RPC`) **hanya dibaca di server**, tidak pernah `NEXT_PUBLIC_`.

### 7.2 Mode demo juri

Supaya juri bisa mencoba semua peran tanpa punya wallet, ada connector wagmi buatan sendiri ([web/lib/judgeConnector.ts](../web/lib/judgeConnector.ts)): pembacaan langsung ke RPC seperti biasa, tapi `eth_sendTransaction` dialihkan ke `/api/demo-tx`, yang menandatanganinya di server dengan `DEMO_MNEMONIC`.

Yang menjaga agar ini tidak jadi lubang keamanan ([web/app/api/demo-tx/route.ts](../web/app/api/demo-tx/route.ts)):

- **tidak ada private key di browser** — mnemonic hanya ada di env server Vercel;
- **tujuan dibatasi** — hanya factory, mUSDT, ReputationRegistry, dan kontrak kampanye yang lolos `isCampaign()`;
- **`value` wajib nol** — akun demo tidak bisa mengirim tBNB ke mana pun;
- **admin lihat saja** — peran admin tidak ada di `DEMO_ROLE_INDEX`, jadi transaksinya ditolak.

Batasan terakhir itu punya akibat nyata saat demo: alur lengkap dari nol berhenti di persetujuan admin. Jadi demo dijalankan dari proyek yang sudah disetujui.

### 7.3 Dua bahasa

Tanpa pustaka i18n. Teks ditulis berpasangan di tempatnya: `tr("Teks Indonesia", "English text")` ([web/lib/i18n.ts](../web/lib/i18n.ts)). Bahasa aktif disimpan di variabel modul, jadi bisa dibaca juga oleh kode di luar komponen React — format angka, pesan galat, kalimat putusan agen. `LangProvider` memperbaruinya lalu merender ulang seluruh halaman.

Render server selalu `"id"`; pilihan bahasa diterapkan setelah halaman dimuat. Konsekuensinya: **konten onchain tidak diterjemahkan** — nama komoditas, lokasi, dan alasan putusan agen tetap bahasa Indonesia, karena begitulah ia tersimpan di chain.

### 7.4 Unggahan

`/api/upload` menerima multipart, maks 5 MB, dan **memeriksa tipe dari isi berkas** (`sniffImageType`), bukan dari `Content-Type` yang dikirim browser — header itu bisa dipalsukan. Hanya JPEG/PNG/WebP.

Satu hal yang sengaja **tidak** dilakukan: EXIF tidak dihapus. Biasanya menghapus EXIF itu praktik baik untuk privasi, tapi di sini GPS dan tanggal foto justru bahan bukti yang diperiksa agen.

Batas platform Vercel ±4,5 MB lebih ketat dari batas aplikasi 5 MB, jadi di produksi yang berlaku adalah 4,5 MB.

### 7.5 Pemicu agen

Kuota GitLab Free hanya 400 menit komputasi per bulan dan satu jadwal dibatasi 24 pipeline per hari, jadi agen tidak bisa dijadwalkan tiap beberapa menit seperti dulu di GitHub Actions. Menunggu jadwal 6 jam jelas terlalu lama untuk demo langsung.

`/api/agent-wake` menyelesaikannya ([web/app/api/agent-wake/route.ts](../web/app/api/agent-wake/route.ts)): setelah petani mengirim foto, web memicu pipeline agen saat itu juga lewat pipeline trigger token GitLab. Inilah jalur utamanya, bukan pelengkap. Pengamannya:

- memicu **hanya kalau** kontrak resmi itu benar-benar punya bukti yang menunggu putusan (`m.status === ProofSubmitted && !m.aiDecided`);
- dilewati kalau agen sudah `queued` atau `in_progress` — tidak menumpuk run;
- jeda minimum 45 detik antar pemicu.

Jadi endpoint ini aman dipanggil siapa saja: tanpa bukti yang menunggu, ia tidak melakukan apa-apa.

---

## 8. Dua mode, satu kode

Seluruh sistem berjalan di dua mode, dipilih dari satu variabel `APP_MODE`. Tidak ada cabang `if (production)` yang berserakan — perbedaannya dipusatkan di adapter.

| | `local` | `testnet` |
|---|---|---|
| Chain | Anvil (31337) | BSC Testnet (97) |
| Penyimpanan | folder `.local-ipfs/` | Pinata |
| Penilaian foto | MockVision | Gemini |
| Cuaca | Open-Meteo, cadangan statis saat offline | Open-Meteo |
| Wallet | akun Anvil | MetaMask + akun demo juri |
| Log | `getLogs` langsung | snapshot + `/api/logs` berlapis |

Pemilihannya satu tempat saja: [agent/src/adapters.ts](../agent/src/adapters.ts) untuk agen, `getStorage()` untuk web. Konsekuensinya: **alur lengkap bisa diuji tanpa internet, tanpa kuota API, dan tanpa gas.** Itu yang membuat pengembangan tetap cepat.

---

## 9. Pengujian

| Lapisan | Jumlah | Status (17 Nov 2026) |
|---|---|---|
| Kontrak (Foundry) | 90 test, 10 suite | 90 lolos |
| Agen (node:test) | 47 test, 13 suite | 47 lolos |

Suite kontrak dipecah menurut yang dijaganya:

| Berkas | Fokus |
|---|---|
| `CampaignFactory.t.sol` | pendaftaran, pembuatan, validasi parameter |
| `HarvestCampaign.t.sol` | pendanaan, milestone, dua kunci, bagi hasil |
| `AccessControl.t.sol` | **setiap** fungsi berizin diuji dari pemanggil yang salah |
| `Scenarios.t.sol` | alur ujung ke ujung: sukses, gagal panen, gagal bayar, sengketa |
| `Rounding.t.sol` | bobot yang tidak habis dibagi, tidak ada debu tertinggal |
| `Modules.t.sol` | ReputationBook & ReservePool |

`AccessControl.t.sol` berdiri sendiri karena di sistem berperan seperti ini, lubang yang paling mungkin bukan matematika yang salah — melainkan satu fungsi yang lupa dijaga.

---

## 10. Struktur repo

```
BagiPanen/
├── contracts/              Foundry
│   ├── src/                7 kontrak + interfaces/
│   ├── test/               7 berkas, 90 test
│   ├── script/             Deploy, Seed, SeedTestnet
│   └── deployments/        anvil.json, bscTestnet.json
├── agent/
│   ├── src/                12 modul, 1.562 baris
│   ├── test/               13 suite, 47 test
│   ├── scripts/            register-agent, feedback backfill
│   ├── agent-card.json     kartu agen ERC-8004
│   └── data/               state (tidak di-commit)
├── web/                    root directory Vercel
│   ├── app/                14 halaman + 6 API route
│   ├── components/         17 komponen + campaign/
│   ├── lib/                25 modul (role, logs, i18n, adapter)
│   └── data/               log-snapshot.json
├── docs/
│   ├── PRD.md              spesifikasi awal (30 Sep)
│   ├── ARSITEKTUR.md       dokumen ini
│   ├── decisions.md        catatan keputusan per gelombang
│   ├── erc8004-notes.md    riset registri, sumber primer
│   └── acceptance.md       hasil uji lokal & testnet
└── .github/workflows/
    ├── .gitlab-ci.yml      agen (dipicu web + jadwal 6 jam) & snapshot log
    └── log-snapshot.yml    snapshot log berkala
```

**Lisensi campuran** (21 Okt 2026): kontrak **MIT**, sedangkan agen, web, skrip, dan dokumen **BUSL-1.1**. Alasannya: kontrak sebaiknya bisa diaudit dan dipakai ulang siapa saja, sementara implementasi di atasnya belum ingin dijadikan produk oleh orang lain.

---

## 11. Alur lengkap, ujung ke ujung

Satu musim tanam, dari pengajuan sampai klaim:

```
 1. Admin        registerCooperative(koperasi, nama)
 2. Koperasi     registerFarmer(petani, nama)
 3. Petani       createCampaign(params)            → Draft
 4. Admin        approveCampaign(kampanye)         → Funding
 5. Investor     approve(mUSDT) lalu fund(jumlah)
                 → terima token BPS 1:1
                 → terkumpul 100%?                 → Active
                    └─ ReputationBook.recordFunded(petani)

 6. Petani       unggah foto → /api/upload → CID
                 submitProof(cid)                  → ProofSubmitted
                 web memicu /api/agent-wake

 7. Agen         pipeline 7 langkah
                 recordVerdict(ok, reasonCID)      → AIReviewed
 8. Koperasi     verifierDecision(ok)
                 → keduanya setuju?                → Released
                    └─ transfer bagian tahap ke petani
                 → tidak setuju, percobaan < 3     → Rejected  (ulangi 6)
                 → tidak setuju, percobaan == 3    → Disputed  (admin putuskan)

 9. Ulangi 6–8 untuk setiap milestone

10. Petani       depositHarvest(jumlah, resiCID)   → Harvested
                 → 55% keuntungan ke petani
                 → 5% ke ReservePool
                 → sisanya jadi investorPool
                 → ReputationBook.recordHarvest(...)

11. Investor     claim()  → modal + bagiannya
```

Dan kalau panen gagal di langkah 10:

```
10'. Admin       markFailed()                      → Failed (Crop)
                 → sisa escrow jadi investorPool
                 → ReputationBook.recordCropFailure(petani)
10''. Admin      ReservePool.compensate(kampanye, jumlah)
                 → investorPool bertambah
11'. Investor    claim()  → pro-rata, kumulatif
```

Petani tidak berutang apa pun. Dan karena yang dicatat adalah `cropFailures`, bukan `defaults`, dia **tetap boleh** mengajukan kampanye musim depan. Inilah bedanya dengan ijon: risikonya dibagi, bukan ditimpakan.

---

## 12. Yang belum ada, dan yang jujur perlu dikatakan

Daftar ini bagian dari dokumen, bukan lampiran. Arsitektur yang menyembunyikan batasnya tidak berguna bagi orang yang mau meneruskannya.

**Batasan desain yang disengaja:**

- **Token porsi tidak bisa dipindahtangankan.** Tidak ada pasar sekunder. Menghindari masalah hukum sekuritas di tahap MVP.
- **Admin satu wallet.** Multisig ada di roadmap. Admin bisa menyetujui kampanye, memutus sengketa, dan menandai gagal panen — itu kekuasaan yang nyata. Yang **tidak** bisa dia lakukan: menarik dana cadangan ke luar kampanye resmi, dan memalsukan reputasi.
- **ValidationRegistry ERC-8004 belum dipakai.** Identitas dan reputasi sudah, validasi belum.
- **Kampanye maksimal 10 milestone**, dan bobotnya wajib berjumlah genap 10.000 bps.

**Keterbatasan praktis:**

- **mUSDT token demo**, bisa di-mint siapa saja maks 10.000 per panggilan.
- **Latensi putusan ±30–50 detik** di testnet. Penyebab utamanya paket gratis Gemini (503/429 lalu pindah model). Di mode lokal dengan MockVision, ≤ 30 detik.
- **Jadwal GitLab hanya jaring pengaman.** Kuota gratisnya membatasi jadwal ke tiap 6 jam, jadi `/api/agent-wake` yang jadi tumpuan, bukan jadwalnya.
- **Foto demo dari Wikimedia Commons** (CC, sumber dicatat di `docs/demo-photos/SUMBER.md`). Bukan foto lapangan, jadi tidak punya EXIF — agen mencatat "EXIF tidak ada" tanpa menolak, sesuai aturan. EXIF tidak pernah dipalsukan.
- **Registri ERC-8004 bisa di-upgrade** oleh pemiliknya, dan spesifikasinya masih status Draft. ABI bisa berubah. `isAgent` sengaja memakai `try/catch` agar kegagalan menutup pintu, bukan membukanya.
- **Unggahan di Vercel ±4,5 MB**, lebih ketat dari batas aplikasi 5 MB.

**Yang tidak dilakukan sistem ini, meski mudah disalahpahami:**

- tidak mendeteksi gambar hasil AI (SHA-256 hanya menangkap foto yang sama persis);
- tidak menolak bukti karena cuaca buruk (cuaca cuma konteks);
- tidak menolak foto yang EXIF-nya hilang;
- tidak menjamin panen — ia menjamin **dana bergerak hanya saat dua pihak yang berdiri sendiri sepakat**, dan setiap langkahnya bisa diperiksa siapa saja.
