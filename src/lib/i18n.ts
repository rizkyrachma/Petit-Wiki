export const SUPPORTED_LOCALES = ["id", "en"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export function isSupportedLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function localeToDataLang(locale: Locale): "ind" | "eng" {
  return locale === "en" ? "eng" : "ind";
}

export interface HomeMessages {
  nav: {
    home: string;
    neighbors: string;
    items: string;
    guides: string;
    search: string;
    switchLocaleAria: string;
  };
  hero: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchLabel: string;
    searchButton: string;
    searchPendingNotice: string;
    secondaryNeighbors: string;
    secondaryItems: string;
    planetAlt: string;
  };
  categories: {
    heading: string;
    subheading: string;
    entryUnit: string;
    setUnit: string;
    comingSoon: string;
    cards: {
      neighbors: { title: string; detail: string };
      omniGallery: { title: string; detail: string };
      furniture: { title: string; detail: string };
      furnitureSets: { title: string; detail: string };
      clothing: { title: string; detail: string };
      outfitSets: { title: string; detail: string };
      recipes: { title: string; detail: string };
      items: { title: string; detail: string };
      starsea: { title: string; detail: string };
      islets: { title: string; detail: string };
      starseaCall: { title: string; detail: string };
      shops: { title: string; detail: string };
      currencies: { title: string; detail: string };
      market: { title: string; detail: string };
      calendar: { title: string; detail: string };
      news: { title: string; detail: string };
      systems: { title: string; detail: string };
      data: { title: string; detail: string };
      guides: { title: string; detail: string };
      tools: { title: string; detail: string };
      changelog: { title: string; detail: string };
    };
  };
  featuredItems: {
    heading: string;
    subheading: string;
    selectedPriceLabel: string;
    selectedCategoryLabel: string;
    selectedQualityLabel: string;
    coinUnit: string;
    unrecorded: string;
  };
  latest: {
    heading: string;
    viewAll: string;
    viewAllNotice: string;
    tabs: {
      news: string;
      guides: string;
      updates: string;
    };
    slides: readonly {
      id: string;
      title: string;
      caption: string;
    }[];
    rows: {
      news: readonly { category: string; date: string; title: string }[];
      guides: readonly { category: string; date: string; title: string }[];
      updates: readonly { category: string; date: string; title: string }[];
    };
  };
  npcSpotlight: {
    heading: string;
    pickerLabel: string;
    birthdayLabel: string;
    unrecorded: string;
    quotePlaceholder: string;
    likesTitle: string;
    homeStyleTitle: string;
  };
  footer: {
    links: {
      home: string;
      categories: string;
      latest: string;
      neighbors: string;
      switchLocale: string;
    };
  };
}

const MONTH_NAMES: Record<Locale, readonly string[]> = {
  id: [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

export function getMonthName(month: number, locale: Locale): string {
  return MONTH_NAMES[locale][month - 1] ?? (locale === "en" ? "Not recorded" : "Belum tercatat");
}

export function formatBirthday(
  birthday: { day: number; month: number } | null | undefined,
  locale: Locale,
): string {
  if (!birthday) {
    return locale === "en" ? "Not recorded" : "Belum tercatat";
  }
  const monthName = MONTH_NAMES[locale][birthday.month - 1];
  if (!monthName) {
    return locale === "en" ? "Not recorded" : "Belum tercatat";
  }
  return locale === "en"
    ? `${monthName} ${birthday.day}`
    : `${birthday.day} ${monthName}`;
}

const MESSAGES: Record<Locale, HomeMessages> = {
  id: {
    nav: {
      home: "Beranda",
      neighbors: "Tetangga",
      items: "Item",
      guides: "Panduan",
      search: "Cari",
      switchLocaleAria: "Ganti bahasa ke Inggris (EN)",
    },
    hero: {
      title: "Jelajahi Dunia Petit Planet",
      subtitle:
        "[Ringkasan singkat Petit Wiki berisi panduan, katalog furnitur, dan data tetangga untuk pemain Indonesia.]",
      searchPlaceholder: "[Cari tetangga, furnitur, resep, atau panduan...]",
      searchLabel: "Kolom pencarian Petit Wiki",
      searchButton: "Cari",
      searchPendingNotice:
        "[Halaman hasil pencarian disiapkan pada tahap berikutnya. Kata kunci:",
      secondaryNeighbors: "Sorotan Tetangga",
      secondaryItems: "Item Pilihan",
      planetAlt: "Ilustrasi planet bercincin dan bintang buatan sendiri",
    },
    categories: {
      heading: "Jelajahi Wiki",
      subheading: "Pilih kategori untuk menelusuri data katalog dan panduan Petit Planet.",
      entryUnit: "halaman",
      setUnit: "set",
      comingSoon: "Segera hadir",
      cards: {
        neighbors: { title: "Tetangga", detail: "hadiah, ulang tahun" },
        omniGallery: { title: "Galeri Omni", detail: "ikan, serangga, tanaman" },
        furniture: { title: "Furnitur", detail: "set, ukuran" },
        furnitureSets: { title: "Set Furnitur", detail: "tiap bagian set" },
        clothing: { title: "Pakaian", detail: "atasan, topi, sepatu" },
        outfitSets: { title: "Set Pakaian", detail: "tiap bagian outfit" },
        recipes: { title: "Resep", detail: "bahan resep" },
        items: { title: "Item", detail: "alat, kotak hadiah, cetak biru" },
        starsea: { title: "Starsea", detail: "bioma, kemunculan" },
        islets: { title: "Islet", detail: "makhluk, kekhasan pulau" },
        starseaCall: { title: "Starsea Call", detail: "pool, undian, tukar" },
        shops: { title: "Toko", detail: "stok, harga" },
        currencies: { title: "Mata Uang", detail: "cara dapat dan pakai" },
        market: { title: "Pasar", detail: "harga panen, temuan toko" },
        calendar: { title: "Kalender", detail: "ulang tahun, musim" },
        news: { title: "Berita", detail: "pengumuman dan kabar terbaru" },
        systems: { title: "Sistem", detail: "cara kerja tiap bagian game" },
        data: { title: "Data", detail: "toko, pencapaian, persahabatan" },
        guides: { title: "Panduan", detail: "pemula, tips bermain" },
        tools: { title: "Alat", detail: "pelacak harian, pengingat" },
        changelog: { title: "Catatan Perubahan", detail: "perubahan tiap pembaruan" },
      },
    },
    featuredItems: {
      heading: "Item Pilihan",
      subheading: "Enam contoh furnitur dari data katalog beserta tingkat Kualitasnya.",
      selectedPriceLabel: "Harga Beli",
      selectedCategoryLabel: "Kategori",
      selectedQualityLabel: "Kualitas",
      coinUnit: "Koin",
      unrecorded: "Belum tercatat",
    },
    latest: {
      heading: "Terbaru",
      viewAll: "Lihat Selengkapnya",
      viewAllNotice: "[Halaman daftar berita dan panduan disiapkan pada tahap berikutnya.]",
      tabs: {
        news: "Berita",
        guides: "Panduan",
        updates: "Pembaruan",
      },
      slides: [
        {
          id: "slide-1",
          title: "[Sorotan Panduan Pemula]",
          caption: "[Ringkasan singkat panduan awal untuk pemain baru.]",
        },
        {
          id: "slide-2",
          title: "[Catatan Pembaruan Data Katalog]",
          caption: "[Ringkasan pembaruan data tetangga dan furnitur dari API.]",
        },
        {
          id: "slide-3",
          title: "[Tips Hadiah Favorit Tetangga]",
          caption: "[Ringkasan cara memilih hadiah sesuai kesukaan tiap tetangga.]",
        },
      ],
      rows: {
        news: [
          {
            category: "Berita",
            date: "[Tanggal 1]",
            title: "[Judul berita komunitas atau pengumuman wiki pertama]",
          },
          {
            category: "Berita",
            date: "[Tanggal 2]",
            title: "[Judul catatan jadwal acara musiman di Petit Planet]",
          },
          {
            category: "Berita",
            date: "[Tanggal 3]",
            title: "[Judul ringkasan pembaruan proyek penggemar Petit Wiki]",
          },
        ],
        guides: [
          {
            category: "Panduan",
            date: "[Tanggal 1]",
            title: "[Panduan awal mengenal tetangga dan hadiah favoritnya]",
          },
          {
            category: "Panduan",
            date: "[Tanggal 2]",
            title: "[Panduan tingkat Kualitas furnitur dari Biasa sampai Miracle]",
          },
          {
            category: "Panduan",
            date: "[Tanggal 3]",
            title: "[Panduan mengumpulkan bahan resep dan hasil alam harian]",
          },
        ],
        updates: [
          {
            category: "Pembaruan",
            date: "[Tanggal 1]",
            title: "[Sinkronisasi data katalog furnitur, resep, makhluk, dan tanaman]",
          },
          {
            category: "Pembaruan",
            date: "[Tanggal 2]",
            title: "[Pembaruan tata letak beranda responsif ponsel dan desktop]",
          },
          {
            category: "Pembaruan",
            date: "[Tanggal 3]",
            title: "[Penambahan dukungan bahasa Indonesia dan Inggris di rute locale]",
          },
        ],
      },
    },
    npcSpotlight: {
      heading: "Sorotan Tetangga",
      pickerLabel: "Pilih tetangga untuk dilihat ringkasannya",
      birthdayLabel: "Ulang Tahun",
      unrecorded: "Belum tercatat",
      quotePlaceholder: "[Kutipan khas tetangga belum tercatat di data.]",
      likesTitle: "Juga menyukai",
      homeStyleTitle: "Gaya rumah favorit",
    },
    footer: {
      links: {
        home: "Beranda",
        categories: "Kategori",
        latest: "Terbaru",
        neighbors: "Tetangga",
        switchLocale: "English (EN)",
      },
    },
  },
  en: {
    nav: {
      home: "Home",
      neighbors: "Neighbors",
      items: "Items",
      guides: "Guides",
      search: "Search",
      switchLocaleAria: "Switch language to Indonesian (ID)",
    },
    hero: {
      title: "Explore the World of Petit Planet",
      subtitle:
        "[Short Petit Wiki summary covering guides, furniture catalog, and neighbor notes for players.]",
      searchPlaceholder: "[Search neighbors, furniture, recipes, or guides...]",
      searchLabel: "Petit Wiki search input",
      searchButton: "Search",
      searchPendingNotice:
        "[The search results page will be added in a later stage. Query:",
      secondaryNeighbors: "Neighbor Spotlight",
      secondaryItems: "Featured Items",
      planetAlt: "Original ringed planet and stars illustration",
    },
    categories: {
      heading: "Browse the Wiki",
      subheading: "Pick a category to explore Petit Planet catalog data and guides.",
      entryUnit: "pages",
      setUnit: "sets",
      comingSoon: "Coming soon",
      cards: {
        neighbors: { title: "Neighbors", detail: "gifts, birthdays" },
        omniGallery: { title: "Omni Gallery", detail: "fish, bugs, crops" },
        furniture: { title: "Furniture", detail: "sets, sizes" },
        furnitureSets: { title: "Furniture sets", detail: "every piece of a set" },
        clothing: { title: "Clothing", detail: "tops, hats, shoes" },
        outfitSets: { title: "Outfit sets", detail: "every piece of an outfit" },
        recipes: { title: "Recipes", detail: "materials" },
        items: { title: "Items", detail: "tools, gift boxes, blueprints" },
        starsea: { title: "Starsea", detail: "biomes, spawns" },
        islets: { title: "Islets", detail: "creatures, specialties" },
        starseaCall: { title: "Starsea Call", detail: "pools, draws, exchanges" },
        shops: { title: "Shops", detail: "stock, prices" },
        currencies: { title: "Currencies", detail: "where to earn and spend" },
        market: { title: "Market", detail: "crop prices, shop finds" },
        calendar: { title: "Calendar", detail: "birthdays, seasons" },
        news: { title: "News", detail: "announcements and updates" },
        systems: { title: "Systems", detail: "how each part of the game works" },
        data: { title: "Data", detail: "shops, achievements, friendship" },
        guides: { title: "Guides", detail: "getting started, tips" },
        tools: { title: "Tools", detail: "daily tracker, reminders" },
        changelog: { title: "Changelog", detail: "what each patch changed" },
      },
    },
    featuredItems: {
      heading: "Featured Items",
      subheading: "Six furniture entries from catalog data with their Quality tiers.",
      selectedPriceLabel: "Buy Price",
      selectedCategoryLabel: "Category",
      selectedQualityLabel: "Quality",
      coinUnit: "Coins",
      unrecorded: "Not recorded",
    },
    latest: {
      heading: "Latest",
      viewAll: "View More",
      viewAllNotice: "[News and guide listing pages will be added in a later stage.]",
      tabs: {
        news: "News",
        guides: "Guides",
        updates: "Updates",
      },
      slides: [
        {
          id: "slide-1",
          title: "[Starter Guide Highlight]",
          caption: "[Short summary of the starter guide for new players.]",
        },
        {
          id: "slide-2",
          title: "[Catalog Data Sync Note]",
          caption: "[Summary of recent neighbor and furniture updates from the API.]",
        },
        {
          id: "slide-3",
          title: "[Neighbor Gift Tips]",
          caption: "[Summary of how to pick gifts matched to each neighbor.]",
        },
      ],
      rows: {
        news: [
          {
            category: "News",
            date: "[Date 1]",
            title: "[First community news or wiki announcement title]",
          },
          {
            category: "News",
            date: "[Date 2]",
            title: "[Seasonal event schedule note title for Petit Planet]",
          },
          {
            category: "News",
            date: "[Date 3]",
            title: "[Petit Wiki fan project progress summary title]",
          },
        ],
        guides: [
          {
            category: "Guide",
            date: "[Date 1]",
            title: "[Starter guide to meeting neighbors and favorite gifts]",
          },
          {
            category: "Guide",
            date: "[Date 2]",
            title: "[Furniture Quality tier guide from Common to Miracle]",
          },
          {
            category: "Guide",
            date: "[Date 3]",
            title: "[Daily foraging and recipe ingredient gathering guide]",
          },
        ],
        updates: [
          {
            category: "Update",
            date: "[Date 1]",
            title: "[Synced furniture, recipe, critter, and crop catalog data]",
          },
          {
            category: "Update",
            date: "[Date 2]",
            title: "[Responsive home page layout for mobile and desktop]",
          },
          {
            category: "Update",
            date: "[Date 3]",
            title: "[Added Indonesian and English locale routes]",
          },
        ],
      },
    },
    npcSpotlight: {
      heading: "Neighbor Spotlight",
      pickerLabel: "Choose a neighbor to preview",
      birthdayLabel: "Birthday",
      unrecorded: "Not recorded",
      quotePlaceholder: "[Neighbor quote is not recorded in catalog data yet.]",
      likesTitle: "Also likes",
      homeStyleTitle: "Favorite home style",
    },
    footer: {
      links: {
        home: "Home",
        categories: "Categories",
        latest: "Latest",
        neighbors: "Neighbors",
        switchLocale: "Bahasa Indonesia (ID)",
      },
    },
  },
};

export interface NeighborsMessages {
  metaTitle: string;
  metaDescription: string;
  detailMetaTitleSuffix: string;
  pageTitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  monthFilterLabel: string;
  monthAllOption: string;
  roleFilterLabel: string;
  roleAllOption: string;
  allOption: string;
  unrecorded: string;
  resetFilter: string;
  resultCountSuffix: string;
  prevNeighborAria: string;
  nextNeighborAria: string;
  emptyTitle: string;
  emptyDescription: string;
  viewDetail: string;
  backToNeighbors: string;
  pickerLabel: string;
  illustrationCaption: string;
  profileHeading: string;
  giftsHeading: string;
  lovedGiftsHeading: string;
  dislikedGiftsHeading: string;
  giftsEmptyTitle: string;
  giftsEmptyDescription: string;
  relationsHeading: string;
  preferencesHeading: string;
  unrecordedDisclosureSuffix: string;
  expertSkillLabel: string;
  hobbySkillLabel: string;
  nicknamesLabel: string;
  recipeCardAction: string;
  outfitCardAction: string;
  neighborNavAria: string;
  stats: {
    role: string;
    birthday: string;
    galaxy: string;
    unlock: string;
    service: string;
    voyageSkills: string;
    secretRecipe: string;
    bffOutfit: string;
    lucaFruit: string;
    seasonal: string;
    englishVoice: string;
    japaneseVoice: string;
  };
  preferences: {
    alsoLikes: string;
    alsoDislikes: string;
    favoriteHomeStyle: string;
    favoritePastimes: string;
  };
}

const NEIGHBORS_MESSAGES: Record<Locale, NeighborsMessages> = {
  id: {
    metaTitle: "Tetangga | Petit Wiki",
    metaDescription: "Daftar tetangga Petit Planet beserta peran, ulang tahun, dan hadiah favorit.",
    detailMetaTitleSuffix: "Tetangga | Petit Wiki",
    pageTitle: "Daftar Tetangga",
    searchLabel: "Cari nama tetangga",
    searchPlaceholder: "Ketik nama tetangga...",
    monthFilterLabel: "Bulan lahir",
    monthAllOption: "Semua bulan",
    roleFilterLabel: "Peran",
    roleAllOption: "Semua peran",
    allOption: "Semua",
    unrecorded: "Belum tercatat",
    resetFilter: "Atur Ulang",
    resultCountSuffix: "tetangga",
    prevNeighborAria: "Tetangga sebelumnya",
    nextNeighborAria: "Tetangga berikutnya",
    emptyTitle: "Tidak ada tetangga yang cocok",
    emptyDescription: "Coba ubah filter bulan lahir, peran, atau kata kunci nama.",
    viewDetail: "Lihat Profil Lengkap",
    backToNeighbors: "Kembali ke Daftar Tetangga",
    pickerLabel: "Pilih tetangga untuk pratinjau",
    illustrationCaption: "Placeholder ilustrasi tetangga",
    profileHeading: "Profil",
    giftsHeading: "Hadiah dan Relasi",
    lovedGiftsHeading: "Hadiah yang Disukai",
    dislikedGiftsHeading: "Hadiah yang Tidak Disukai",
    giftsEmptyTitle: "Belum ada hadiah tercatat",
    giftsEmptyDescription: "Daftar hadiah favorit tetangga ini belum tersedia di data katalog.",
    relationsHeading: "Hubungan & Rahasia",
    preferencesHeading: "Preferensi Lainnya",
    unrecordedDisclosureSuffix: "info belum tercatat",
    expertSkillLabel: "Keahlian",
    hobbySkillLabel: "Hobi",
    nicknamesLabel: "Nama panggilan untukmu",
    recipeCardAction: "Lihat resep",
    outfitCardAction: "Lihat pakaian",
    neighborNavAria: "Navigasi antar tetangga",
    stats: {
      role: "Peran",
      birthday: "Ulang Tahun",
      galaxy: "Peta Bintang",
      unlock: "Cara Membuka",
      service: "Layanan",
      voyageSkills: "Keahlian Voyage",
      secretRecipe: "Resep Rahasia",
      bffOutfit: "BFF Outfit",
      lucaFruit: "Luca Fruit",
      seasonal: "Tetangga Musiman",
      englishVoice: "Pengisi Suara EN",
      japaneseVoice: "Pengisi Suara JP",
    },
    preferences: {
      alsoLikes: "Juga menyukai",
      alsoDislikes: "Juga tidak menyukai",
      favoriteHomeStyle: "Gaya rumah favorit",
      favoritePastimes: "Kegiatan favorit",
    },
  },
  en: {
    metaTitle: "Neighbors | Petit Wiki",
    metaDescription: "Petit Planet neighbor directory with roles, birthdays, and favorite gifts.",
    detailMetaTitleSuffix: "Neighbor | Petit Wiki",
    pageTitle: "Neighbors",
    searchLabel: "Search neighbor name",
    searchPlaceholder: "Type a neighbor name...",
    monthFilterLabel: "Birth month",
    monthAllOption: "All months",
    roleFilterLabel: "Role",
    roleAllOption: "All roles",
    allOption: "All",
    unrecorded: "Not recorded",
    resetFilter: "Reset",
    resultCountSuffix: "neighbors",
    prevNeighborAria: "Previous neighbor",
    nextNeighborAria: "Next neighbor",
    emptyTitle: "No matching neighbors",
    emptyDescription: "Try clearing the birth month, role, or name search filter.",
    viewDetail: "View Full Profile",
    backToNeighbors: "Back to Neighbors",
    pickerLabel: "Choose a neighbor to preview",
    illustrationCaption: "Neighbor illustration placeholder",
    profileHeading: "Profile",
    giftsHeading: "Gifts and Relations",
    lovedGiftsHeading: "Loved Gifts",
    dislikedGiftsHeading: "Disliked Gifts",
    giftsEmptyTitle: "No gifts recorded yet",
    giftsEmptyDescription: "Favorite gifts for this neighbor are not recorded in catalog data yet.",
    relationsHeading: "Relations & Secrets",
    preferencesHeading: "Other Preferences",
    unrecordedDisclosureSuffix: "unrecorded details",
    expertSkillLabel: "Expert",
    hobbySkillLabel: "Enthusiast",
    nicknamesLabel: "Nicknames for you",
    recipeCardAction: "View recipe",
    outfitCardAction: "View outfit",
    neighborNavAria: "Neighbor navigation",
    stats: {
      role: "Role",
      birthday: "Birthday",
      galaxy: "Star Map",
      unlock: "How to Unlock",
      service: "Service",
      voyageSkills: "Voyage Skills",
      secretRecipe: "Secret Recipe",
      bffOutfit: "BFF Outfit",
      lucaFruit: "Luca Fruit",
      seasonal: "Seasonal Neighbor",
      englishVoice: "English Voice",
      japaneseVoice: "Japanese Voice",
    },
    preferences: {
      alsoLikes: "Also likes",
      alsoDislikes: "Also dislikes",
      favoriteHomeStyle: "Favorite home style",
      favoritePastimes: "Favorite pastimes",
    },
  },
};

export function getNeighborsMessages(locale: Locale): NeighborsMessages {
  return NEIGHBORS_MESSAGES[locale];
}

export interface ItemsMessages {
  metaTitle: string;
  metaDescription: string;
  detailMetaTitleSuffix: string;
  pageTitle: string;
  pageSubtitle: string;
  tabs: {
    furniture: string;
    "furniture-set": string;
    clothing: string;
    "outfit-set": string;
    recipe: string;
    item: string;
    critter: string;
    forage: string;
    crop: string;
    currency: string;
  };
  filters: {
    searchLabel: string;
    searchPlaceholder: string;
    categoryLabel: string;
    categoryAll: string;
    qualityLabel: string;
    qualityAll: string;
    sortLabel: string;
    reset: string;
    resultSuffix: string;
  };
  sortOptions: {
    catalog: string;
    nameAsc: string;
    nameDesc: string;
    priceDesc: string;
    priceAsc: string;
    qualityDesc: string;
  };
  qualityLabels: {
    common: string;
    uncommon: string;
    rare: string;
    stellar: string;
    miracle: string;
    unknown: string;
  };
  pagination: {
    prev: string;
    next: string;
    pageOf: string;
  };
  emptyTitle: string;
  emptyDescription: string;
  detail: {
    backToItems: string;
    statsHeading: string;
    obtainHeading: string;
    relationsHeading: string;
    quality: string;
    buyPrice: string;
    seedPrice: string;
    sellPrice: string;
    category: string;
    size: string;
    recipeOutput: string;
    recipeMaterials: string;
    craftedFrom: string;
    lovedByHeading: string;
    dislikedByHeading: string;
    usedInRecipesHeading: string;
    setPiecesHeading: string;
    partOfSetsHeading: string;
    usedInShopsHeading: string;
    usedInBannersHeading: string;
    pieceCountLabel: string;
    pieceUnit: string;
    noRelations: string;
    coinUnit: string;
    unrecorded: string;
  };
}

const ITEMS_MESSAGES: Record<Locale, ItemsMessages> = {
  id: {
    metaTitle: "Katalog Item | Petit Wiki",
    metaDescription:
      "Daftar furnitur, resep, makhluk, hasil alam, dan tanaman Petit Planet lengkap dengan Kualitas, harga, dan relasi.",
    detailMetaTitleSuffix: "Item | Petit Wiki",
    pageTitle: "Katalog Item",
    pageSubtitle: "Telusuri furnitur, resep, makhluk, hasil alam, dan tanaman beserta tingkat Kualitas dan harganya.",
    tabs: {
      furniture: "Furnitur",
      "furniture-set": "Set Furnitur",
      clothing: "Pakaian",
      "outfit-set": "Set Pakaian",
      recipe: "Resep",
      item: "Item",
      critter: "Makhluk",
      forage: "Hasil Alam",
      crop: "Tanaman",
      currency: "Mata Uang",
    },
    filters: {
      searchLabel: "Cari nama item",
      searchPlaceholder: "Cari nama item...",
      categoryLabel: "Sub-kategori",
      categoryAll: "Semua kategori",
      qualityLabel: "Kualitas",
      qualityAll: "Semua Kualitas",
      sortLabel: "Urutkan",
      reset: "Atur Ulang",
      resultSuffix: "item",
    },
    sortOptions: {
      catalog: "Urutan Katalog",
      nameAsc: "Nama A ke Z",
      nameDesc: "Nama Z ke A",
      priceDesc: "Harga Tertinggi",
      priceAsc: "Harga Terendah",
      qualityDesc: "Kualitas Tertinggi",
    },
    qualityLabels: {
      common: "Biasa",
      uncommon: "Berkualitas",
      rare: "Langka",
      stellar: "Stellar",
      miracle: "Miracle",
      unknown: "Belum tercatat",
    },
    pagination: {
      prev: "Sebelumnya",
      next: "Berikutnya",
      pageOf: "Halaman",
    },
    emptyTitle: "Tidak ada item yang cocok",
    emptyDescription: "Coba ubah filter kategori, Kualitas, atau kata kunci pencarian.",
    detail: {
      backToItems: "Kembali ke Katalog Item",
      statsHeading: "Statistik Item",
      obtainHeading: "Cara Didapat dan Dibuat",
      relationsHeading: "Relasi",
      quality: "Kualitas",
      buyPrice: "Harga Beli",
      seedPrice: "Harga Benih",
      sellPrice: "Harga Jual",
      category: "Kategori",
      size: "Ukuran",
      recipeOutput: "Hasil Resep",
      recipeMaterials: "Bahan Resep",
      craftedFrom: "Dibuat dari Resep",
      lovedByHeading: "Disukai oleh Tetangga",
      dislikedByHeading: "Tidak Disukai oleh Tetangga",
      usedInRecipesHeading: "Dipakai di Resep",
      setPiecesHeading: "Bagian dalam Set",
      partOfSetsHeading: "Bagian dari Set",
      usedInShopsHeading: "Dipakai di Toko",
      usedInBannersHeading: "Dipakai di Starsea Call",
      pieceCountLabel: "Jumlah Bagian",
      pieceUnit: "bagian",
      noRelations: "Belum tercatat relasi untuk item ini.",
      coinUnit: "Koin",
      unrecorded: "Belum tercatat",
    },
  },
  en: {
    metaTitle: "Item Catalog | Petit Wiki",
    metaDescription:
      "Browse Petit Planet furniture, recipes, critters, forage, and crops with Quality tiers, prices, and relations.",
    detailMetaTitleSuffix: "Item | Petit Wiki",
    pageTitle: "Item Catalog",
    pageSubtitle: "Browse furniture, recipes, critters, forage, and crops with Quality tiers and prices.",
    tabs: {
      furniture: "Furniture",
      "furniture-set": "Furniture Sets",
      clothing: "Clothing",
      "outfit-set": "Outfit Sets",
      recipe: "Recipes",
      item: "Items",
      critter: "Critters",
      forage: "Forage",
      crop: "Crops",
      currency: "Currencies",
    },
    filters: {
      searchLabel: "Search item name",
      searchPlaceholder: "Search item name...",
      categoryLabel: "Sub-category",
      categoryAll: "All categories",
      qualityLabel: "Quality",
      qualityAll: "All Quality",
      sortLabel: "Sort by",
      reset: "Reset",
      resultSuffix: "items",
    },
    sortOptions: {
      catalog: "Catalog Order",
      nameAsc: "Name A to Z",
      nameDesc: "Name Z to A",
      priceDesc: "Highest Price",
      priceAsc: "Lowest Price",
      qualityDesc: "Highest Quality",
    },
    qualityLabels: {
      common: "Common",
      uncommon: "Uncommon",
      rare: "Rare",
      stellar: "Stellar",
      miracle: "Miracle",
      unknown: "Not recorded",
    },
    pagination: {
      prev: "Previous",
      next: "Next",
      pageOf: "Page",
    },
    emptyTitle: "No matching items",
    emptyDescription: "Try clearing the category, Quality, or search filter.",
    detail: {
      backToItems: "Back to Item Catalog",
      statsHeading: "Item Stats",
      obtainHeading: "How to Obtain and Craft",
      relationsHeading: "Relations",
      quality: "Quality",
      buyPrice: "Buy Price",
      seedPrice: "Seed Price",
      sellPrice: "Sell Price",
      category: "Category",
      size: "Size",
      recipeOutput: "Recipe Output",
      recipeMaterials: "Recipe Materials",
      craftedFrom: "Crafted From Recipe",
      lovedByHeading: "Loved by Neighbors",
      dislikedByHeading: "Disliked by Neighbors",
      usedInRecipesHeading: "Used in Recipes",
      setPiecesHeading: "Pieces in This Set",
      partOfSetsHeading: "Part of Set",
      usedInShopsHeading: "Used in Shops",
      usedInBannersHeading: "Used in Starsea Call",
      pieceCountLabel: "Piece Count",
      pieceUnit: "pieces",
      noRelations: "No relations recorded for this entry yet.",
      coinUnit: "Coins",
      unrecorded: "Not recorded",
    },
  },
};

export interface WorldMessages {
  metaTitle: string;
  metaDescription: string;
  pageTitle: string;
  pageSubtitle: string;
  tabs: {
    planetoid: string;
    islet: string;
    banner: string;
    shop: string;
  };
  filters: {
    searchLabel: string;
    searchPlaceholder: string;
    galaxyLabel: string;
    galaxyAll: string;
    typeLabel: string;
    typeAll: string;
    resultSuffix: string;
    reset: string;
  };
  labels: {
    biome: string;
    unlock: string;
    galaxy: string;
    type: string;
    tiers: string;
    creatures: string;
    specialties: string;
    status: string;
    currencies: string;
    featured: string;
    keeper: string;
    unrecorded: string;
    emptyTitle: string;
    emptyDescription: string;
  };
}

const WORLD_MESSAGES: Record<Locale, WorldMessages> = {
  id: {
    metaTitle: "Dunia dan Ekonomi | Petit Wiki",
    metaDescription: "Data Starsea, pulau kecil, Starsea Call, dan toko di Petit Planet.",
    pageTitle: "Dunia dan Ekonomi",
    pageSubtitle: "Jelajahi planetoid Starsea, pulau kecil, undian Starsea Call, dan daftar toko.",
    tabs: {
      planetoid: "Starsea",
      islet: "Islet",
      banner: "Starsea Call",
      shop: "Toko",
    },
    filters: {
      searchLabel: "Cari nama pulau",
      searchPlaceholder: "Cari nama islet...",
      galaxyLabel: "Galaksi",
      galaxyAll: "Semua galaksi",
      typeLabel: "Tipe pulau",
      typeAll: "Semua tipe",
      resultSuffix: "entri",
      reset: "Atur Ulang",
    },
    labels: {
      biome: "Bioma",
      unlock: "Cara Membuka",
      galaxy: "Galaksi",
      type: "Tipe",
      tiers: "Tingkat",
      creatures: "Makhluk",
      specialties: "Kekhasan Pulau",
      status: "Status",
      currencies: "Mata Uang",
      featured: "Item Unggulan",
      keeper: "Penjaga Toko",
      unrecorded: "Belum tercatat",
      emptyTitle: "Tidak ada data yang cocok",
      emptyDescription: "Ubah filter galaksi, tipe, atau kata kunci pencarian.",
    },
  },
  en: {
    metaTitle: "World and Economy | Petit Wiki",
    metaDescription: "Starsea planetoids, islets, Starsea Call banners, and shops in Petit Planet.",
    pageTitle: "World and Economy",
    pageSubtitle: "Explore Starsea planetoids, islets, Starsea Call pools, and shop listings.",
    tabs: {
      planetoid: "Starsea",
      islet: "Islets",
      banner: "Starsea Call",
      shop: "Shops",
    },
    filters: {
      searchLabel: "Search islet name",
      searchPlaceholder: "Search islet name...",
      galaxyLabel: "Galaxy",
      galaxyAll: "All galaxies",
      typeLabel: "Islet type",
      typeAll: "All types",
      resultSuffix: "entries",
      reset: "Reset",
    },
    labels: {
      biome: "Biome",
      unlock: "How to Unlock",
      galaxy: "Galaxy",
      type: "Type",
      tiers: "Tiers",
      creatures: "Creatures",
      specialties: "Specialties",
      status: "Status",
      currencies: "Currencies",
      featured: "Featured Items",
      keeper: "Shopkeeper",
      unrecorded: "Not recorded",
      emptyTitle: "No matching entries",
      emptyDescription: "Try changing the galaxy, type, or search filter.",
    },
  },
};

export function getWorldMessages(locale: Locale): WorldMessages {
  return WORLD_MESSAGES[locale];
}

export interface CalendarMessages {
  metaTitle: string;
  metaDescription: string;
  pageTitle: string;
  pageSubtitle: string;
  tabs: {
    market: string;
    calendar: string;
  };
  market: {
    heading: string;
    subheading: string;
    greenmarketTab: string;
    glennsGoodsTab: string;
    searchLabel: string;
    searchPlaceholder: string;
    windowSelectLabel: string;
    activeWindowBadge: string;
    changesInPrefix: string;
    dayShort: string;
    hourShort: string;
    minuteShort: string;
    wantsPrefix: string;
    recordedValuePrefix: string;
    coinUnit: string;
    catalogOnlyLabel: string;
    viewItemLabel: string;
    staticNotice: string;
    keeperLabel: string;
    currencyLabel: string;
    stockCountSuffix: string;
    scheduleCountSuffix: string;
    prevPage: string;
    nextPage: string;
    pageOf: string;
    emptyTitle: string;
    emptyDescription: string;
    reset: string;
  };
  calendar: {
    heading: string;
    subheading: string;
    birthdaysHeading: string;
    noBirthdays: string;
    seasonsHeading: string;
    seasonsSubheading: string;
    seasonCol: string;
    fromCol: string;
    toCol: string;
    seasonalCreaturesHeading: string;
    seasonalCreaturesSubheading: string;
    noSeasonalCreatures: string;
    greenmarketHeading: string;
    greenmarketSubheading: string;
    datesCol: string;
    wantedCropsCol: string;
    greenmarketSearchLabel: string;
    greenmarketSearchPlaceholder: string;
    seasonNames: Record<string, string>;
  };
}

const CALENDAR_MESSAGES: Record<Locale, CalendarMessages> = {
  id: {
    metaTitle: "Pasar dan Kalender | Petit Wiki",
    metaDescription: "Jadwal Greenmarket, katalog Glenn's Goods, ulang tahun tetangga, musim, dan makhluk musiman Petit Planet.",
    pageTitle: "Pasar dan Kalender",
    pageSubtitle: "Pantau tanaman pilihan Greenmarket, katalog Glenn's Goods, jadwal musim, ulang tahun tetangga, dan makhluk musiman.",
    tabs: {
      market: "Pasar",
      calendar: "Kalender",
    },
    market: {
      heading: "Pasar",
      subheading: "Tanaman pilihan Greenmarket pekan ini dan katalog barang berharga beli di Glenn's Goods.",
      greenmarketTab: "Greenmarket",
      glennsGoodsTab: "Glenn's Goods",
      searchLabel: "Cari tanaman atau barang toko",
      searchPlaceholder: "Cari tanaman atau barang toko...",
      windowSelectLabel: "Pilih periode jadwal",
      activeWindowBadge: "Pekan ini",
      changesInPrefix: "Harga berganti dalam",
      dayShort: "hr",
      hourShort: "jam",
      minuteShort: "mnt",
      wantsPrefix: "Permintaan pekan ini:",
      recordedValuePrefix: "Nilai tercatat",
      coinUnit: "Koin",
      catalogOnlyLabel: "Jadwal katalog",
      viewItemLabel: "Lihat detail",
      staticNotice: "Petit Wiki adalah situs statis tanpa login pengguna. Harga yang ditampilkan berasal dari jadwal katalog resmi API, bukan kiriman harga harian antar pemain.",
      keeperLabel: "Penjaga Toko",
      currencyLabel: "Mata Uang",
      stockCountSuffix: "barang",
      scheduleCountSuffix: "jadwal",
      prevPage: "Sebelumnya",
      nextPage: "Berikutnya",
      pageOf: "Halaman",
      emptyTitle: "Tidak ada data yang cocok",
      emptyDescription: "Coba kata kunci lain atau atur ulang pencarian.",
      reset: "Atur Ulang",
    },
    calendar: {
      heading: "Kalender",
      subheading: "Ulang tahun tetangga, rotasi musim, makhluk musiman, dan seluruh jadwal Greenmarket.",
      birthdaysHeading: "Ulang Tahun",
      noBirthdays: "Tidak ada ulang tahun",
      seasonsHeading: "Musim",
      seasonsSubheading: "Rotasi tanggal setiap musim yang tercatat pada data jadwal.",
      seasonCol: "Musim",
      fromCol: "Mulai",
      toCol: "Selesai",
      seasonalCreaturesHeading: "Makhluk Musiman",
      seasonalCreaturesSubheading: "Makhluk yang hanya muncul pada musim tertentu (tidak tersedia sepanjang tahun).",
      noSeasonalCreatures: "Belum ada makhluk khusus untuk musim ini.",
      greenmarketHeading: "Greenmarket",
      greenmarketSubheading: "Seluruh rotasi tanggal dan tanaman yang dicari di Greenmarket.",
      datesCol: "Tanggal",
      wantedCropsCol: "Tanaman yang dicari",
      greenmarketSearchLabel: "Filter jadwal Greenmarket berdasarkan tanaman",
      greenmarketSearchPlaceholder: "Filter nama tanaman di tabel...",
      seasonNames: {
        spring: "Musim Semi",
        summer: "Musim Panas",
        autumn: "Musim Gugur",
        fall: "Musim Gugur",
        winter: "Musim Dingin",
      },
    },
  },
  en: {
    metaTitle: "Market and Calendar | Petit Wiki",
    metaDescription: "Greenmarket schedules, Glenn's Goods catalog, neighbor birthdays, seasons, and seasonal creatures in Petit Planet.",
    pageTitle: "Market and Calendar",
    pageSubtitle: "Track this week's Greenmarket crops, Glenn's Goods catalog, seasons, neighbor birthdays, and seasonal creatures.",
    tabs: {
      market: "Market",
      calendar: "Calendar",
    },
    market: {
      heading: "Market",
      subheading: "This week's wanted Greenmarket crops and priced catalog items from Glenn's Goods.",
      greenmarketTab: "Greenmarket",
      glennsGoodsTab: "Glenn's Goods",
      searchLabel: "Search crops and shop items",
      searchPlaceholder: "Search crops and shop items...",
      windowSelectLabel: "Select schedule window",
      activeWindowBadge: "This week",
      changesInPrefix: "Prices change in",
      dayShort: "d",
      hourShort: "h",
      minuteShort: "min",
      wantsPrefix: "This week's market wants:",
      recordedValuePrefix: "Recorded value",
      coinUnit: "Coins",
      catalogOnlyLabel: "Catalog schedule",
      viewItemLabel: "View item",
      staticNotice: "Petit Wiki is a static fan wiki without user accounts. Displayed entries come from the synced API schedule rather than live player-submitted prices.",
      keeperLabel: "Shopkeeper",
      currencyLabel: "Currency",
      stockCountSuffix: "items",
      scheduleCountSuffix: "schedules",
      prevPage: "Previous",
      nextPage: "Next",
      pageOf: "Page",
      emptyTitle: "No matching entries",
      emptyDescription: "Try another search term or reset the filter.",
      reset: "Reset",
    },
    calendar: {
      heading: "Calendar",
      subheading: "Neighbor birthdays, season windows, seasonal creatures, and the full Greenmarket schedule.",
      birthdaysHeading: "Birthdays",
      noBirthdays: "No birthdays",
      seasonsHeading: "Seasons",
      seasonsSubheading: "Recorded start and end dates for each seasonal rotation.",
      seasonCol: "Season",
      fromCol: "From",
      toCol: "To",
      seasonalCreaturesHeading: "Seasonal creatures",
      seasonalCreaturesSubheading: "Creatures that only appear in specific seasons rather than year-round.",
      noSeasonalCreatures: "No creatures recorded exclusively for this season.",
      greenmarketHeading: "Greenmarket",
      greenmarketSubheading: "Full rotation of dates and wanted crops.",
      datesCol: "Dates",
      wantedCropsCol: "Wanted crops",
      greenmarketSearchLabel: "Filter Greenmarket table by crop name",
      greenmarketSearchPlaceholder: "Filter crop name in table...",
      seasonNames: {
        spring: "Spring",
        summer: "Summer",
        autumn: "Autumn",
        fall: "Autumn",
        winter: "Winter",
      },
    },
  },
};

export function getCalendarMessages(locale: Locale): CalendarMessages {
  return CALENDAR_MESSAGES[locale];
}

export interface GuidesMessages {
  metaTitle: string;
  metaDescription: string;
  detailMetaTitleSuffix: string;
  pageTitle: string;
  pageSubtitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  categoryAll: string;
  resultSuffix: string;
  reset: string;
  emptyTitle: string;
  emptyDescription: string;
  backToGuides: string;
  updatedLabel: string;
  generalCategory: string;
  categoryLabels: Record<string, string>;
  noNotes: string;
}

const GUIDES_MESSAGES: Record<Locale, GuidesMessages> = {
  id: {
    metaTitle: "Panduan | Petit Wiki",
    metaDescription: "Kumpulan panduan bermain, cara mencari Dough, kode penukaran, dan tips Petit Planet.",
    detailMetaTitleSuffix: "Panduan | Petit Wiki",
    pageTitle: "Panduan Bermain",
    pageSubtitle: "Pelajari dasar permainan, cara mendapatkan mata uang, hingga tips harian Petit Planet.",
    searchLabel: "Cari judul panduan",
    searchPlaceholder: "Cari panduan...",
    categoryAll: "Semua kategori",
    resultSuffix: "panduan",
    reset: "Atur Ulang",
    emptyTitle: "Tidak ada panduan yang cocok",
    emptyDescription: "Coba ubah kategori atau kata kunci pencarian.",
    backToGuides: "Kembali ke Daftar Panduan",
    updatedLabel: "Diperbarui",
    generalCategory: "Umum",
    categoryLabels: {
      basics: "Dasar",
      money: "Ekonomi",
    },
    noNotes: "Catatan lengkap panduan belum tercatat.",
  },
  en: {
    metaTitle: "Guides | Petit Wiki",
    metaDescription: "Gameplay guides, Dough earning tips, redeem codes, and walkthroughs for Petit Planet.",
    detailMetaTitleSuffix: "Guide | Petit Wiki",
    pageTitle: "Guides",
    pageSubtitle: "Read beginner walkthroughs, currency guides, and daily tips for Petit Planet.",
    searchLabel: "Search guide title",
    searchPlaceholder: "Search guides...",
    categoryAll: "All categories",
    resultSuffix: "guides",
    reset: "Reset",
    emptyTitle: "No matching guides",
    emptyDescription: "Try another category or search term.",
    backToGuides: "Back to Guides",
    updatedLabel: "Updated",
    generalCategory: "General",
    categoryLabels: {
      basics: "Basics",
      money: "Money",
    },
    noNotes: "Full guide notes are not recorded yet.",
  },
};

export function getGuidesMessages(locale: Locale): GuidesMessages {
  return GUIDES_MESSAGES[locale];
}

export interface NewsMessages {
  metaTitle: string;
  metaDescription: string;
  pageTitle: string;
  pageSubtitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  categoryAll: string;
  resultSuffix: string;
  reset: string;
  emptyTitle: string;
  emptyDescription: string;
  readSource: string;
  categoryLabels: Record<string, string>;
}

const NEWS_MESSAGES: Record<Locale, NewsMessages> = {
  id: {
    metaTitle: "Berita | Petit Wiki",
    metaDescription: "Daftar pengumuman, acara, dan kabar terbaru Petit Planet.",
    pageTitle: "Berita dan Pengumuman",
    pageSubtitle: "Ringkasan kabar, acara, dan pemberitahuan resmi terbaru dari Petit Planet.",
    searchLabel: "Cari judul berita",
    searchPlaceholder: "Cari berita...",
    categoryAll: "Semua kategori",
    resultSuffix: "berita",
    reset: "Atur Ulang",
    emptyTitle: "Tidak ada berita yang cocok",
    emptyDescription: "Coba ubah filter kategori atau kata kunci pencarian.",
    readSource: "Baca Sumber",
    categoryLabels: {
      notice: "Pemberitahuan",
      event: "Acara",
      guide: "Panduan",
      news: "Berita",
    },
  },
  en: {
    metaTitle: "News | Petit Wiki",
    metaDescription: "Latest announcements, events, and updates for Petit Planet.",
    pageTitle: "News and Announcements",
    pageSubtitle: "Curated summaries of official notices, events, and updates for Petit Planet.",
    searchLabel: "Search news title",
    searchPlaceholder: "Search news...",
    categoryAll: "All categories",
    resultSuffix: "articles",
    reset: "Reset",
    emptyTitle: "No matching news",
    emptyDescription: "Try changing the category or search term.",
    readSource: "Read Source",
    categoryLabels: {
      notice: "Notice",
      event: "Event",
      guide: "Guide",
      news: "News",
    },
  },
};

export function getNewsMessages(locale: Locale): NewsMessages {
  return NEWS_MESSAGES[locale];
}

export function getItemsMessages(locale: Locale): ItemsMessages {
  return ITEMS_MESSAGES[locale];
}

export function getHomeMessages(locale: Locale): HomeMessages {
  return MESSAGES[locale];
}
