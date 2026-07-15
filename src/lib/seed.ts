import { DatabaseState } from '../types';

export const getInitialSeedData = (): DatabaseState => {
  const now = new Date();
  const formatOffsetDate = (days: number) => {
    const d = new Date();
    d.setDate(now.getDate() + days);
    return d.toISOString().split('T')[0];
  };

  const ws1Id = 'ws-career-finance';
  const ws2Id = 'ws-self-growth';

  const dream1Id = 'dream-beli-rumah';
  const dream2Id = 'dream-berat-ideal';

  const bp1_1 = 'bp-rumah-1';
  const bp1_2 = 'bp-rumah-2';
  const bp2_1 = 'bp-diet-1';

  return {
    workspaces: [
      {
        id: ws1Id,
        name: 'Karier & Keuangan',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: ws2Id,
        name: 'Pengembangan Diri & Kesehatan',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
    ],
    dreams: [
      {
        id: dream1Id,
        workspace_id: ws1Id,
        name: 'Membeli Rumah Impian KPR',
        category: 'Keuangan',
        description: 'Membeli rumah tapak type 36 atau 45 di area sub-urban dengan budget bersahabat dan cicilan aman.',
        status: 'active',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: dream2Id,
        workspace_id: ws2Id,
        name: 'Berat Badan Ideal & Hidup Sehat',
        category: 'Kesehatan & Kebugaran',
        description: 'Mencapai berat badan 65 kg dengan lingkar perut sehat, meningkatkan stamina, dan membiasakan olahraga 3x seminggu.',
        status: 'active',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
    ],
    blueprints: [
      {
        id: bp1_1,
        dream_id: dream1Id,
        step_number: 1,
        title: 'Riset Area & Kriteria Rumah',
        description: 'Mempelajari harga pasar, fasilitas publik terdekat, jarak ke kantor, dan menentukan kriteria teknis rumah.',
        status: 'completed',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: bp1_2,
        dream_id: dream1Id,
        step_number: 2,
        title: 'Kumpulkan Uang Muka (DP)',
        description: 'Mengumpulkan target tabungan khusus DP 15% dari total harga rumah ditambah biaya-biaya legalitas.',
        status: 'in_progress',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: bp2_1,
        dream_id: dream2Id,
        step_number: 1,
        title: 'Membangun Kebiasaan Olahraga & Defisit Kalori',
        description: 'Jogging/cardio 3x seminggu, mengurangi gula tambahan, dan mengonsumsi makanan padat nutrisi.',
        status: 'in_progress',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      }
    ],
    checklists: [
      {
        id: 'chk-rumah-1',
        blueprint_id: bp1_1,
        dream_id: dream1Id,
        title: 'Kumpulkan brosur perumahan di BSD dan Gading Serpong',
        due_date: formatOffsetDate(-3),
        completed: true,
        completed_at: now.toISOString(),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'chk-rumah-2',
        blueprint_id: bp1_2,
        dream_id: dream1Id,
        title: 'Transfer bulanan tabungan DP rumah Rp 3.000.000',
        due_date: formatOffsetDate(0), // due today
        completed: false,
        completed_at: null,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'chk-rumah-3',
        blueprint_id: bp1_2,
        dream_id: dream1Id,
        title: 'Survei lokasi perumahan cluster Alya Regency',
        due_date: formatOffsetDate(4),
        completed: false,
        completed_at: null,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'chk-diet-1',
        blueprint_id: bp2_1,
        dream_id: dream2Id,
        title: 'Latihan beban / angkat dumble di rumah 30 menit',
        due_date: formatOffsetDate(0), // due today
        completed: false,
        completed_at: null,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'chk-diet-2',
        blueprint_id: bp2_1,
        dream_id: dream2Id,
        title: 'Persiapan bekal makan siang sehat tanpa minyak berlebih',
        due_date: formatOffsetDate(-1),
        completed: true,
        completed_at: now.toISOString(),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      }
    ],
    budgets: [
      {
        id: 'budget-rumah-dp',
        dream_id: dream1Id,
        name: 'Dana Tabungan DP',
        amount: 150000000,
        actual: 45000000,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'budget-rumah-admin',
        dream_id: dream1Id,
        name: 'Biaya Notaris & KPR',
        amount: 25000000,
        actual: 5000000,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      }
    ],
    savings: [
      {
        id: 'saving-rumah',
        dream_id: dream1Id,
        name: 'Tabungan Utama Rumah Impian',
        target_amount: 150000000,
        current_amount: 45000000,
        currency: 'IDR',
        due_date: '2029-12-31',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      }
    ],
    journals: [
      {
        id: 'j-rumah-1',
        dream_id: dream1Id,
        title: 'Impian ini dimulai hari ini!',
        content: 'Saya sangat bersemangat. Membeli rumah sendiri adalah impian sejak mulai bekerja. Walaupun jalannya panjang (5 tahun), dengan blueprint ini saya yakin setiap langkah kecil akan mendekatkan saya ke kunci pintu rumah sendiri.',
        image_url: '',
        drive_file_id: '',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      }
    ],
    moods: [
      {
        id: 'm-1',
        score: 5,
        note: 'Sangat produktif, checklist rumah terselesaikan dengan baik!',
        date: formatOffsetDate(0),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'm-2',
        score: 4,
        note: 'Badan agak lelah tapi senang bisa olahraga rutin',
        date: formatOffsetDate(-1),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'm-3',
        score: 3,
        note: 'Beban kerja kantor padat, harus tetap fokus ke tujuan jangka panjang',
        date: formatOffsetDate(-2),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'm-4',
        score: 5,
        note: 'Hari libur yang menyenangkan, survei brosur-brosur rumah',
        date: formatOffsetDate(-3),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'm-5',
        score: 4,
        note: 'Sehat lahir batin, bersyukur atas nikmat hari ini',
        date: formatOffsetDate(-4),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      }
    ],
    gratitude: [
      {
        id: 'g-1',
        content: 'Bisa makan siang nikmat buatan sendiri dan hemat budget.',
        date: formatOffsetDate(0),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      },
      {
        id: 'g-2',
        content: 'Keluarga dalam keadaan sehat walafiat.',
        date: formatOffsetDate(-1),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      }
    ],
    reflections: [
      {
        id: 'ref-1',
        dream_id: dream1Id,
        type: 'weekly',
        questions_answers: JSON.stringify([
          { q: 'Apa kemajuan terbesar minggu ini?', a: 'Berhasil riset brosur perumahan di 3 lokasi berbeda.' },
          { q: 'Apa hambatan terbesar dan solusinya?', a: 'Godaan pengeluaran impulsif di akhir pekan. Diatasi dengan transfer tabungan langsung di awal bulan.' },
          { q: 'Bagaimana perasaan Anda secara keseluruhan?', a: 'Optimis dan termotivasi.' }
        ]),
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      }
    ],
    gallery: []
  };
};

export const DAILY_WISDOM_QUOTES = [
  { quote: "Setiap impian besar dimulai dengan seorang pemimpi. Ingatlah selalu, kamu memiliki kekuatan, kesabaran, dan hasrat untuk meraih bintang-bintang untuk mengubah dunia.", author: "Harriet Tubman" },
  { quote: "Masa depan adalah milik mereka yang percaya pada keindahan impian mereka.", author: "Eleanor Roosevelt" },
  { quote: "Jangan biarkan hari kemarin menyita terlalu banyak hari ini.", author: "Will Rogers" },
  { quote: "Satu-satunya cara untuk melakukan pekerjaan hebat adalah dengan mencintai apa yang kamu lakukan.", author: "Steve Jobs" },
  { quote: "Tindakan adalah kunci dasar untuk semua kesuksesan.", author: "Pablo Picasso" },
  { quote: "Perjalanan seribu mil dimulai dengan satu langkah kecil.", author: "Lao Tzu" },
  { quote: "Sukses bukanlah kunci kebahagiaan. Kebahagiaan adalah kunci kesuksesan. Jika Anda mencintai apa yang Anda lakukan, Anda akan sukses.", author: "Albert Schweitzer" },
  { quote: "Kunci menuju kebahagiaan adalah memiliki impian. Kunci menuju kesuksesan adalah membuat impian itu menjadi kenyataan.", author: "Anonim" },
  { quote: "Setiap langkah kecil yang diambil dengan konsistensi akan melahirkan lompatan besar suatu hari nanti.", author: "Dream Planner" }
];
