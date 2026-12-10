"use client";

import { useState } from "react";
import {
  AvatarPicker,
  Badge,
  BirthdayCalendar,
  CategoryCard,
  Chip,
  ChipList,
  FilterPanel,
  FrameCard,
  GameCard,
  InventoryGrid,
  ItemCard,
  ItemIcon,
  ItemSlot,
  ListRow,
  NextBirthdayCard,
  NpcAvatar,
  PillButton,
  QualityBadge,
  ResetCountdown,
  StatRow,
  Tabs,
  TopBar,
  WaveDivider,
  type BirthdayNeighborEntry,
  type FilterGroup,
  type FrameSlide,
  type NavItem,
  type SortOption,
  type TabItem,
} from "@/components/game";
import type { QualityKey } from "@/lib/format";
import { DEMO_NPC_ICONS, DEMO_QUALITY_ICONS } from "../demo-icons";

// Domain .invalid khusus uji gagal muat (onError) tanpa menembak CDN sungguhan.
const BROKEN_ICON_URL = "https://icons.example.invalid/x.webp";

interface DemoItem {
  id: string;
  name: string;
  qualityKey: QualityKey;
  qualityLabel: string;
  category: string;
  price: number | null;
  iconUrl: string | null;
}

const DEMO_ITEMS: readonly DemoItem[] = [
  {
    id: "demo-1",
    name: "Kursi Kayu Biasa",
    qualityKey: "common",
    qualityLabel: "Biasa",
    category: "Dasar",
    price: 120,
    iconUrl: DEMO_QUALITY_ICONS.common,
  },
  {
    id: "demo-2",
    name: "Lentera Taman",
    qualityKey: "uncommon",
    qualityLabel: "Berkualitas",
    category: "Dekorasi",
    price: 260,
    iconUrl: DEMO_QUALITY_ICONS.uncommon,
  },
  {
    id: "demo-3",
    name: "Teleskop Langit",
    qualityKey: "rare",
    qualityLabel: "Langka",
    category: "Fungsional",
    price: 540,
    iconUrl: DEMO_QUALITY_ICONS.rare,
  },
  {
    id: "demo-4",
    name: "Lampu Bintang",
    qualityKey: "stellar",
    qualityLabel: "Stellar",
    category: "Dekorasi",
    price: 1200,
    iconUrl: DEMO_QUALITY_ICONS.stellar,
  },
  {
    id: "demo-5",
    name: "Mahkota Planet",
    qualityKey: "miracle",
    qualityLabel: "Miracle",
    category: "Khusus",
    price: 2800,
    iconUrl: DEMO_QUALITY_ICONS.miracle,
  },
  {
    id: "demo-6",
    name: "Benda Misterius",
    qualityKey: "unknown",
    qualityLabel: "Belum tercatat",
    category: "Lainnya",
    price: null,
    iconUrl: DEMO_QUALITY_ICONS.unknown,
  },
];

const DEMO_NPCS = [
  {
    id: "npc-koko",
    name: "Koko",
    role: "Penjaga Kebun",
    birthday: "12 Mei",
    quote: "Tanah lembap pagi ini cocok untuk menanam bibit baru.",
    likes: "Hijau, Rotan, Pupuk, Peralatan kebun",
    dislikes: "Logam berat, Plastik",
    emptyPref: "",
    iconUrl: DEMO_NPC_ICONS.npcA,
  },
  {
    id: "npc-rina",
    name: "Rina",
    role: "Pengamat Bintang",
    birthday: "4 Oktober",
    quote: "Cincin planet kecil terlihat paling terang menjelang tengah malam.",
    likes: "Biru, Teleskop, Lentera, Teh hangat",
    dislikes: "Suara bising",
    emptyPref: "   ",
    iconUrl: DEMO_NPC_ICONS.npcB,
  },
  {
    id: "npc-tama",
    name: "Tama",
    role: "Pengrajin",
    birthday: null,
    quote: "Kayu yang dipotong rapi membuat meja bertahan bertahun-tahun.",
    likes: "Kayu, Kain lembut, Lampu hangat",
    dislikes: "",
    emptyPref: "",
    iconUrl: BROKEN_ICON_URL,
  },
] as const;

const DEMO_NAV_ITEMS: readonly NavItem[] = [
  { id: "beranda", label: "Beranda", href: "#topbar" },
  { id: "npc", label: "Tetangga", href: "#npc" },
  { id: "item", label: "Item", href: "#kualitas-dan-ikon" },
  { id: "panduan", label: "Panduan", href: "#tab-daftar" },
  { id: "cari", label: "Cari", href: "#tombol-chip" },
];

const QUALITY_FILTERS: readonly { key: "all" | QualityKey; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "common", label: "Biasa" },
  { key: "uncommon", label: "Berkualitas" },
  { key: "rare", label: "Langka" },
  { key: "stellar", label: "Stellar" },
  { key: "miracle", label: "Miracle" },
];

const DEMO_FILTER_GROUPS: readonly FilterGroup[] = [
  {
    id: "kategori",
    label: "Kategori",
    initialVisible: 4,
    options: [
      { value: "kursi", label: "Kursi", count: 24 },
      { value: "meja", label: "Meja", count: 18 },
      { value: "lampu", label: "Lampu", count: 12 },
      { value: "hiasan", label: "Hiasan", count: 9 },
      { value: "rak", label: "Rak", count: 6 },
      { value: "karpet", label: "Karpet", count: 4 },
      { value: "kolam", label: "Kolam", count: 0 },
    ],
  },
  {
    id: "kualitas",
    label: "Kualitas",
    initialVisible: 6,
    options: [
      { value: "common", label: "Biasa", count: 31 },
      { value: "uncommon", label: "Berkualitas", count: 19 },
      { value: "rare", label: "Langka", count: 8 },
      { value: "stellar", label: "Stellar", count: 2 },
      { value: "miracle", label: "Miracle", count: 0 },
    ],
  },
];

const DEMO_SORT_OPTIONS: readonly SortOption[] = [
  { value: "catalog", label: "Urutan Katalog" },
  { value: "name-asc", label: "Nama A ke Z" },
  { value: "price-desc", label: "Harga Tertinggi" },
];

const DEMO_BIRTHDAYS: readonly BirthdayNeighborEntry[] = [
  {
    id: "b-koko",
    name: "Koko",
    iconUrl: DEMO_NPC_ICONS.npcA,
    birthday: { day: 7, month: 12 },
    href: "#npc",
  },
  {
    id: "b-rina",
    name: "Rina",
    iconUrl: DEMO_NPC_ICONS.npcB,
    birthday: { day: 8, month: 12 },
    href: "#npc",
  },
  {
    id: "b-tama",
    name: "Tama",
    iconUrl: null,
    birthday: { day: 15, month: 12 },
    href: "#npc",
  },
  {
    id: "b-sari",
    name: "Sari",
    iconUrl: DEMO_NPC_ICONS.npcA,
    birthday: { day: 22, month: 12 },
    href: "#npc",
  },
  {
    id: "b-dodi",
    name: "Dodi",
    iconUrl: DEMO_NPC_ICONS.npcB,
    birthday: { day: 22, month: 12 },
    href: "#npc",
  },
  {
    id: "b-nina",
    name: "Nina",
    iconUrl: null,
    birthday: { day: 22, month: 12 },
    href: "#npc",
  },
];

const DEMO_CALENDAR_TODAY = new Date(2026, 11, 10);

export function ComponentsShowcase() {
  const [activeNav, setActiveNav] = useState("item");
  const [actionCount, setActionCount] = useState(0);
  const [selectedQuality, setSelectedQuality] = useState<"all" | QualityKey>("all");
  const [gridMode, setGridMode] = useState<"populated" | "loading" | "empty" | "error">("populated");
  const [selectedItemId, setSelectedItemId] = useState(DEMO_ITEMS[3].id);
  const [selectedNpcId, setSelectedNpcId] = useState<string>(DEMO_NPCS[0].id);
  const [selectedRowTitle, setSelectedRowTitle] = useState("Pembaruan Katalog Furnitur");
  const [panelFilters, setPanelFilters] = useState<Record<string, readonly string[]>>({
    kategori: ["kursi"],
    kualitas: ["rare"],
  });
  const [panelSort, setPanelSort] = useState("catalog");
  const [simulateJustReset, setSimulateJustReset] = useState(false);

  const handleTogglePanelFilter = (groupId: string, value: string) => {
    setPanelFilters((prev) => {
      const current = prev[groupId] ?? [];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [groupId]: next };
    });
  };

  const filteredItems =
    selectedQuality === "all"
      ? DEMO_ITEMS
      : DEMO_ITEMS.filter((item) => item.qualityKey === selectedQuality);

  const activeItem =
    DEMO_ITEMS.find((item) => item.id === selectedItemId) ?? DEMO_ITEMS[0];
  const activeNpc =
    DEMO_NPCS.find((npc) => npc.id === selectedNpcId) ?? DEMO_NPCS[0];

  const slides: FrameSlide[] = [
    {
      id: "slide-1",
      title: "Pratinjau Dunia Malam",
      caption: "Ilustrasi planet dan bintang buatan sendiri di dalam bingkai ganda.",
      content: (
        <div className="bg-night-stars flex h-full w-full items-center justify-center p-6 text-star-white">
          <svg viewBox="0 0 220 140" className="h-32 w-48" aria-hidden="true">
            <ellipse
              cx="110"
              cy="74"
              rx="86"
              ry="20"
              fill="none"
              stroke="var(--color-yellow-soft)"
              strokeWidth="6"
              transform="rotate(-14 110 74)"
            />
            <circle cx="110" cy="70" r="40" fill="var(--color-teal)" />
            <path
              d="M28 92 C 74 110, 146 94, 192 54"
              fill="none"
              stroke="var(--color-yellow-primary)"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ),
    },
    {
      id: "slide-2",
      title: "Pratinjau Dunia Krem",
      caption: "Latar krem bertitik halus dengan kontras teks cokelat tua.",
      content: (
        <div className="bg-cream-dots flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
          <Badge variant="leaf">Katalog</Badge>
          <p className="text-xl font-black italic text-ink-primary">
            Tata Letak Baca Nyaman
          </p>
        </div>
      ),
    },
  ];

  const tabItems: TabItem[] = [
    {
      id: "terbaru",
      label: "Terbaru",
      content: (
        <div className="space-y-1">
          <ListRow
            category="Pembaruan"
            date="2026-12-08"
            title="Pembaruan Katalog Furnitur"
            onClick={() => setSelectedRowTitle("Pembaruan Katalog Furnitur")}
          />
          <ListRow
            category="Panduan"
            date="2026-12-06"
            title="Cara Menyusun Hadiah Favorit Tetangga untuk Pemula yang Sangat Panjang Judulnya"
            onClick={() =>
              setSelectedRowTitle("Cara Menyusun Hadiah Favorit Tetangga")
            }
          />
          <ListRow
            category="Catatan"
            date="2026-12-02"
            title="Baris Nonaktif sebagai Contoh Keadaan"
            disabled
            onClick={() => setSelectedRowTitle("Nonaktif")}
          />
        </div>
      ),
    },
    {
      id: "panduan",
      label: "Panduan",
      content: (
        <div className="space-y-1">
          <ListRow
            category="Dasar"
            date="2026-12-05"
            title="Mengenal 5 Tingkat Kualitas Furnitur"
            onClick={() => setSelectedRowTitle("Mengenal 5 Tingkat Kualitas Furnitur")}
          />
        </div>
      ),
    },
    {
      id: "arsip",
      label: "Arsip",
      disabled: true,
      content: <p className="text-sm text-ink-secondary">Belum tersedia.</p>,
    },
  ];

  return (
    <div className="bg-cream-dots text-ink-primary">
      <TopBar
        id="topbar"
        items={DEMO_NAV_ITEMS}
        activeId={activeNav}
        onSelect={setActiveNav}
        actionLabel="Cari Cepat"
        onAction={() => setActionCount((c) => c + 1)}
      />

      <section
        id="topbar-intro"
        className="bg-night-stars -mt-18 px-4 pt-24 pb-8 text-star-white sm:px-6 lg:-mt-22 lg:px-10 lg:pt-28"
      >
        <div className="mx-auto max-w-6xl space-y-3">
          <Badge variant="teal">Khusus Pengembangan</Badge>
          <h1 className="text-3xl font-black italic tracking-tight sm:text-5xl">
            Pratinjau Komponen Petit Wiki
          </h1>
          <div className="divider-dotted-night max-w-2xl" aria-hidden="true" />
          <p className="max-w-2xl text-base leading-relaxed text-cream-light">
            Seluruh komponen bergaya game menggunakan data contoh buatan sendiri
            (tanpa URL atau gambar asli). Menu aktif saat ini: {activeNav}.
          </p>
        </div>
      </section>

      <WaveDivider variant="night-to-cream" />

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 lg:px-10">
        <section id="kualitas-dan-ikon" className="scroll-mt-24 space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              QualityBadge, ItemSlot, dan Tiga Keadaan Ikon
            </h2>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          <GameCard className="space-y-5">
            <div className="space-y-2">
              <h3 className="text-lg font-extrabold italic">
                QualityBadge (Lengkap dan Mode Ringkas)
              </h3>
              <div className="flex flex-wrap items-center gap-2.5">
                {DEMO_ITEMS.map((item) => (
                  <QualityBadge
                    key={item.id}
                    qualityKey={item.qualityKey}
                    label={item.qualityLabel}
                  />
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {DEMO_ITEMS.map((item) => (
                  <QualityBadge
                    key={`${item.id}-compact`}
                    qualityKey={item.qualityKey}
                    label={item.qualityLabel}
                    compact
                  />
                ))}
              </div>
              <p className="text-sm text-ink-secondary">
                Mode ringkas tetap menyertakan label lengkap lewat teks aksesibel
                (sr-only), dan label lengkap tampil penuh di panel detail.
              </p>
            </div>

            <div className="divider-dotted-cream" aria-hidden="true" />

            <div className="space-y-3">
              <h3 className="text-lg font-extrabold italic">
                Tiga Keadaan Ikon (Ukuran dan Bingkai Tetap Tanpa Pergeseran)
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col items-center gap-2 rounded-card bg-cream-bg/70 p-4">
                  <p className="text-sm font-extrabold text-ink-secondary">
                    1. Memuat
                  </p>
                  <ItemSlot
                    name="Lentera Memuat"
                    iconUrl={DEMO_QUALITY_ICONS.rare}
                    qualityKey="rare"
                    qualityLabel="Langka"
                    size="lg"
                    forceIconState="loading"
                  />
                </div>
                <div className="flex flex-col items-center gap-2 rounded-card bg-cream-bg/70 p-4">
                  <p className="text-sm font-extrabold text-ink-secondary">
                    2. Berhasil
                  </p>
                  <ItemSlot
                    name="Lampu Bintang"
                    iconUrl={DEMO_QUALITY_ICONS.stellar}
                    qualityKey="stellar"
                    qualityLabel="Stellar"
                    size="lg"
                  />
                </div>
                <div className="flex flex-col items-center gap-2 rounded-card bg-cream-bg/70 p-4">
                  <p className="text-sm font-extrabold text-ink-secondary">
                    3. Gagal
                  </p>
                  <ItemSlot
                    name="Ikon Rusak"
                    iconUrl={BROKEN_ICON_URL}
                    qualityKey="miracle"
                    qualityLabel="Miracle"
                    size="lg"
                  />
                </div>
              </div>
            </div>

            <div className="divider-dotted-cream" aria-hidden="true" />

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-3 lg:col-span-2">
                <h3 className="text-lg font-extrabold italic">
                  Semua Tingkat Kualitas pada ItemSlot (Ketuk untuk Detail)
                </h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {DEMO_ITEMS.map((item) => (
                    <ItemSlot
                      key={item.id}
                      name={item.name}
                      iconUrl={item.iconUrl}
                      qualityKey={item.qualityKey}
                      qualityLabel={item.qualityLabel}
                      size="lg"
                      selected={item.id === activeItem.id}
                      onClick={() => setSelectedItemId(item.id)}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-card bg-cream-bg/80 p-4">
                <div className="flex items-center gap-3 pb-3">
                  <ItemIcon
                    src={activeItem.iconUrl}
                    name={activeItem.name}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-lg font-black italic">
                      {activeItem.name}
                    </p>
                    <QualityBadge
                      qualityKey={activeItem.qualityKey}
                      label={activeItem.qualityLabel}
                    />
                  </div>
                </div>
                <dl>
                  <StatRow label="Kategori" value={activeItem.category} />
                  <StatRow
                    label="Harga Beli"
                    value={activeItem.price !== null ? `${activeItem.price} Koin` : null}
                  />
                  <StatRow
                    label="Kualitas"
                    value={activeItem.qualityLabel}
                  />
                </dl>
              </div>
            </div>
          </GameCard>
        </section>
      </div>

      <section
        id="inventory-grid"
        className="bg-block-honey px-4 py-10 text-ink-primary sm:px-6 lg:px-10"
      >
        <div className="mx-auto max-w-6xl space-y-5">
          <div className="space-y-2">
            <Badge variant="teal">Blok Warna: Madu</Badge>
            <h2 className="text-2xl font-black italic sm:text-3xl">
              InventoryGrid dan Filter Kualitas
            </h2>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {QUALITY_FILTERS.map((filter) => (
              <Chip
                key={filter.key}
                active={selectedQuality === filter.key}
                onClick={() => {
                  setSelectedQuality(filter.key);
                  setGridMode("populated");
                }}
              >
                {filter.label}
              </Chip>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PillButton
              variant={gridMode === "populated" ? "primary" : "cream"}
              onClick={() => setGridMode("populated")}
            >
              Terisi
            </PillButton>
            <PillButton
              variant={gridMode === "loading" ? "primary" : "cream"}
              onClick={() => setGridMode("loading")}
            >
              Memuat
            </PillButton>
            <PillButton
              variant={gridMode === "empty" ? "primary" : "cream"}
              onClick={() => setGridMode("empty")}
            >
              Kosong
            </PillButton>
            <PillButton
              variant={gridMode === "error" ? "primary" : "cream"}
              onClick={() => setGridMode("error")}
            >
              Galat
            </PillButton>
          </div>

          <InventoryGrid
            loading={gridMode === "loading"}
            empty={gridMode === "empty" || filteredItems.length === 0}
            error={
              gridMode === "error"
                ? "Contoh tampilan galat yang jelas tanpa menyalahkan pengguna."
                : null
            }
            onRetry={() => setGridMode("populated")}
          >
            {filteredItems.map((item) => (
              <ItemSlot
                key={item.id}
                name={item.name}
                iconUrl={item.iconUrl}
                qualityKey={item.qualityKey}
                qualityLabel={item.qualityLabel}
                compactQuality
                size="sm"
                onClick={() => setSelectedItemId(item.id)}
              />
            ))}
          </InventoryGrid>
        </div>
      </section>

      <section
        id="tombol-chip"
        className="bg-block-teal px-4 py-10 text-star-white sm:px-6 lg:px-10"
      >
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="space-y-2">
            <Badge variant="yellow">Blok Warna: Teal</Badge>
            <h2 className="text-2xl font-black italic sm:text-3xl">
              PillButton, Badge, ChipList, StatRow, dan GameCard
            </h2>
            <p className="max-w-2xl text-base font-extrabold text-star-white">
              Blok teal memakai teks putih tebal atau besar agar kontras tetap aman
              di atas ambang WCAG AA.
            </p>
            <div className="divider-dotted-night" aria-hidden="true" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <GameCard className="space-y-4">
              <h3 className="text-lg font-extrabold italic">
                PillButton (Aksi Terhitung: {actionCount})
              </h3>
              <div className="flex flex-wrap items-center gap-3">
                <PillButton
                  variant="primary"
                  onClick={() => setActionCount((c) => c + 1)}
                >
                  Tombol Utama
                </PillButton>
                <PillButton
                  variant="cream"
                  onClick={() => setActionCount((c) => c + 1)}
                >
                  Lihat Selengkapnya
                </PillButton>
                <PillButton
                  variant="dark"
                  onClick={() => setActionCount((c) => c + 1)}
                >
                  Aksi Sekunder
                </PillButton>
                <PillButton
                  variant="icon"
                  aria-label="Kembali ke atas"
                  href="#topbar"
                >
                  <svg viewBox="0 0 20 20" width={16} height={16} aria-hidden="true">
                    <path fill="currentColor" d="M10 4l6 8H4l6-8z" />
                  </svg>
                </PillButton>
                <PillButton variant="primary" disabled>
                  Nonaktif
                </PillButton>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Badge variant="teal">Peran</Badge>
                <Badge variant="leaf">Tanaman</Badge>
                <Badge variant="orange">Baru</Badge>
                <Badge variant="yellow">Sorotan</Badge>
                <Badge variant="cream">Netral</Badge>
              </div>
            </GameCard>

            <div className="space-y-5">
              <GameCard layered className="space-y-4">
                <h3 className="text-lg font-extrabold italic">
                  ChipList (Memakai splitList)
                </h3>
                <ChipList
                  title="Juga menyukai"
                  text="Hitam, Putih, Hidangan buah, Sandal"
                />
                <ChipList
                  title="Gaya rumah favorit"
                  text="Kayu, kuning jingga"
                />
                <ChipList title="Kelompok Kosong (Harus Tersembunyi)" text=" , , " />
              </GameCard>

              <dl className="px-2">
                <StatRow label="Contoh Relasi" value="Disukai 3 Tetangga" tone="teal" />
                <StatRow label="Resep Terkait" value={null} tone="teal" />
              </dl>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 lg:px-10">
        <section id="tab-daftar" className="grid gap-8 lg:grid-cols-2">
          <div className="min-w-0 space-y-4">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              FrameCard (Carousel)
            </h2>
            <FrameCard slides={slides} />
          </div>

          <div className="min-w-0 space-y-4">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              Tabs dan ListRow
            </h2>
            <GameCard className="space-y-4">
              <Tabs items={tabItems} />
              <p className="text-sm font-bold text-ink-secondary">
                Baris terpilih: {selectedRowTitle}
              </p>
            </GameCard>
          </div>
        </section>

        <section id="category-card" className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              CategoryCard
            </h2>
            <p className="text-sm font-bold text-ink-secondary">
              Kartu kategori dengan kotak ikon SVG buatan sendiri, jumlah halaman, dan keterangan singkat.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <CategoryCard
              title="Tetangga"
              count={17}
              summary="hadiah, ulang tahun"
              iconName="neighbors"
              iconBgClass="bg-block-sage"
              href="#npc"
            />
            <CategoryCard
              title="Furnitur"
              count={986}
              summary="set, ukuran, kualitas"
              iconName="furniture"
              iconBgClass="bg-block-honey"
              href="#item-card"
            />
            <CategoryCard
              title="Resep"
              count={450}
              summary="bahan, hasil masakan"
              iconName="recipes"
              iconBgClass="bg-block-blue"
              onClick={() => setActionCount((c) => c + 1)}
            />
            <CategoryCard
              title="Makhluk"
              count={317}
              summary="ikan, serangga, musim"
              iconName="critters"
              iconBgClass="bg-block-lavender"
              onClick={() => setActionCount((c) => c + 1)}
            />
            <CategoryCard
              title="Panduan"
              count={37}
              summary="pemula, tips bermain"
              iconName="guides"
              iconBgClass="bg-block-sage"
              onClick={() => setActionCount((c) => c + 1)}
            />
            <CategoryCard
              title="Kategori Nonaktif"
              count={0}
              summary="contoh keadaan nonaktif"
              iconName="calendar"
              iconBgClass="bg-cream-chip"
              disabled
            />
          </div>
        </section>

        <section id="item-card" className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              ItemCard (Favorit localStorage)
            </h2>
            <p className="text-sm font-bold text-ink-secondary">
              Ubin gambar berbingkai lembut, tombol bintang 44 px terpisah dari tautan kartu, lencana Kualitas, ukuran, dan harga koin.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <ItemCard
              id="dev-card-1"
              name="Kursi Kayu Biasa"
              iconUrl={DEMO_QUALITY_ICONS.common}
              qualityKey="common"
              qualityLabel="Biasa"
              sizeText="1 x 1"
              price={120}
              href="#item-card"
            />
            <ItemCard
              id="dev-card-2"
              name="Teleskop Langit Berbingkai Ganda untuk Observatorium"
              iconUrl={DEMO_QUALITY_ICONS.rare}
              qualityKey="rare"
              qualityLabel="Langka"
              sizeText="2 x 2"
              price={540}
              href="#item-card"
            />
            <ItemCard
              id="dev-card-3"
              name="Mahkota Planet"
              iconUrl={DEMO_QUALITY_ICONS.miracle}
              qualityKey="miracle"
              qualityLabel="Miracle"
              sizeText="2 x 3"
              price={2800}
              onClick={() => setActionCount((c) => c + 1)}
            />
            <ItemCard
              id="dev-card-4"
              name="Benda Misterius (Ikon Gagal & Kualitas Kosong)"
              iconUrl={BROKEN_ICON_URL}
              qualityKey="unknown"
              sizeText={null}
              price={null}
              onClick={() => setActionCount((c) => c + 1)}
            />
            <ItemCard
              id="dev-card-5"
              name="Item Nonaktif"
              iconUrl={DEMO_QUALITY_ICONS.uncommon}
              qualityKey="uncommon"
              qualityLabel="Berkualitas"
              sizeText="1 x 2"
              price={260}
              disabled
            />
          </div>
        </section>

        <section id="filter-panel" className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              FilterPanel (Desktop & Lembar Bawah Ponsel)
            </h2>
            <p className="text-sm font-bold text-ink-secondary">
              Chip dengan jumlah hasil, chip 0 hasil tetap tampil redup, ekspansi [n] lainnya, dan lembar bawah otomatis di bawah 600 px.
            </p>
          </div>
          <FilterPanel
            groups={DEMO_FILTER_GROUPS}
            selected={panelFilters}
            onToggleOption={handleTogglePanelFilter}
            onClearAll={() => setPanelFilters({})}
            sortOptions={DEMO_SORT_OPTIONS}
            selectedSort={panelSort}
            onSortChange={setPanelSort}
          />
        </section>

        <section id="kalender-reset" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-block h-5 w-5 rounded-badge bg-leaf"
              />
              <h2 className="text-2xl font-black italic sm:text-3xl">
                Kalender &amp; Reset Harian
              </h2>
            </div>

            <PillButton
              variant="cream"
              onClick={() => setSimulateJustReset((prev) => !prev)}
            >
              {simulateJustReset
                ? "Kembali ke Hitung Mundur"
                : "Uji Status Baru Saja Reset"}
            </PillButton>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-5 lg:col-span-5">
              <ResetCountdown
                forceJustResetRegionId={simulateJustReset ? "asia" : undefined}
              />
              <NextBirthdayCard
                entries={DEMO_BIRTHDAYS}
                referenceDate={DEMO_CALENDAR_TODAY}
              />
            </div>

            <div className="lg:col-span-7">
              <BirthdayCalendar
                entries={DEMO_BIRTHDAYS}
                initialYear={2026}
                initialMonth={12}
                referenceDate={DEMO_CALENDAR_TODAY}
              />
            </div>
          </div>
        </section>
      </div>

      <WaveDivider variant="cream-to-night" />

      <section id="npc" className="bg-night-stars px-4 pt-10 pb-24 text-star-white sm:px-6 sm:pb-28 lg:px-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="min-w-0 space-y-4">
              <h2 className="text-4xl font-black italic sm:text-5xl">
                {activeNpc.name}
              </h2>
              <Badge variant="teal">{activeNpc.role}</Badge>
              <div className="divider-dotted-night" aria-hidden="true" />
              <p className="text-base leading-relaxed text-cream-light">
                {activeNpc.quote}
              </p>
              <dl className="max-w-md">
                <StatRow
                  label="Ulang Tahun"
                  value={activeNpc.birthday}
                  tone="night"
                />
                <StatRow
                  label="Status Ikon"
                  value={
                    activeNpc.id === "npc-tama"
                      ? "URL .invalid (placeholder inisial)"
                      : "SVG Data URI contoh"
                  }
                  tone="night"
                />
              </dl>
              <AvatarPicker
                options={DEMO_NPCS.map((npc) => ({
                  id: npc.id,
                  name: npc.name,
                  iconUrl: npc.iconUrl,
                }))}
                selectedId={activeNpc.id}
                onSelect={setSelectedNpcId}
              />
            </div>

            <div className="flex flex-col items-center gap-4">
              <NpcAvatar
                src={activeNpc.iconUrl}
                name={activeNpc.name}
                size="lg"
                selected
              />
              <GameCard className="w-full max-w-md space-y-3">
                <ChipList title="Juga menyukai" text={activeNpc.likes} />
                <ChipList title="Juga tidak menyukai" text={activeNpc.dislikes} />
                <ChipList title="Kosong" text={activeNpc.emptyPref} />
              </GameCard>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
