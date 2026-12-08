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
    items: {
      neighbors: string;
      furniture: string;
      recipes: string;
      critters: string;
      crops: string;
      forage: string;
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
      heading: "Jelajahi Kategori",
      subheading: "[Pilih kategori data yang ingin ditelusuri.]",
      entryUnit: "entri",
      items: {
        neighbors: "Tetangga",
        furniture: "Furnitur",
        recipes: "Resep",
        critters: "Makhluk",
        crops: "Tanaman",
        forage: "Hasil Alam",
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
      heading: "Browse Categories",
      subheading: "[Pick a catalog category to explore.]",
      entryUnit: "entries",
      items: {
        neighbors: "Neighbors",
        furniture: "Furniture",
        recipes: "Recipes",
        critters: "Critters",
        crops: "Crops",
        forage: "Forage",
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
  preferencesHeading: string;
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
    profileHeading: "Profil Tetangga",
    giftsHeading: "Hadiah dan Relasi",
    lovedGiftsHeading: "Hadiah yang Disukai",
    dislikedGiftsHeading: "Hadiah yang Tidak Disukai",
    preferencesHeading: "Preferensi Lainnya",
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
    profileHeading: "Neighbor Profile",
    giftsHeading: "Gifts and Relations",
    lovedGiftsHeading: "Loved Gifts",
    dislikedGiftsHeading: "Disliked Gifts",
    preferencesHeading: "Other Preferences",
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

export function getHomeMessages(locale: Locale): HomeMessages {
  return MESSAGES[locale];
}
