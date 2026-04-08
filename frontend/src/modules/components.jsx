import { useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { resolveMediaUrl } from "./api";

export function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? <p className="badge mb-3">{eyebrow}</p> : null}
      <h2 className="font-display text-4xl leading-tight text-stone-900 sm:text-5xl">{title}</h2>
      {description ? <p className="mt-4 max-w-2xl text-base leading-7 text-stone-600">{description}</p> : null}
    </div>
  );
}

export function buildWhatsAppLink(phone, text) {
  return `https://wa.me/${phone || "6281234567890"}?text=${encodeURIComponent(text)}`;
}

export function RatingStars({ value = 0, count, muted = false }) {
  const rounded = Math.round(Number(value || 0));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex text-amber-500">
        {Array.from({ length: 5 }).map((_, index) => <span key={index}>{index < rounded ? "\u2605" : "\u2606"}</span>)}
      </div>
      <span className={`text-sm ${muted ? "text-stone-400" : "text-stone-600"}`}>
        {Number(value || 0).toFixed(1)}
        {typeof count === "number" ? ` (${count} ulasan)` : ""}
      </span>
    </div>
  );
}

function PublicNavLinks({ settings, user, onClick }) {
  return (
    <>
      {[
        ["/", "Beranda"],
        ["/catalog", "Katalog"],
        ["/payment-methods", "Metode Bayar"],
        ["/about", "Tentang"],
      ].map(([to, label]) => (
        <NavLink key={to} to={to} onClick={onClick} className="text-sm font-semibold text-stone-600 transition hover:text-brand-600">
          {label}
        </NavLink>
      ))}
      {settings?.location_url ? (
        <a href={settings.location_url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-stone-600 transition hover:text-brand-600">
          Lokasi
        </a>
      ) : null}
      {user?.role === "admin" ? (
        <NavLink to="/admin" onClick={onClick} className="text-sm font-semibold text-stone-600 transition hover:text-brand-600">
          Admin
        </NavLink>
      ) : null}
    </>
  );
}

export function PublicHeader({ settings }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const waHref = buildWhatsAppLink(settings?.phone, "Halo, saya ingin bertanya tentang produk mebel dan pilihan model yang tersedia.");

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-stone-50/85 backdrop-blur-xl">
      <div className="container-app py-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="font-display text-2xl leading-none text-brand-700 sm:text-3xl">
              {settings?.site_name || "Mebel Jati Bintang"}
            </Link>
            <nav className="hidden gap-6 md:flex">
              <PublicNavLinks settings={settings} user={user} />
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <a href={waHref} target="_blank" rel="noreferrer" className="btn-secondary py-2">Tanya via WA</a>
            {user ? (
              <>
                <Link to="/account" className="text-sm font-semibold text-stone-700">{user.name}</Link>
                <button onClick={logout} className="btn-secondary py-2">Keluar</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-semibold text-stone-700">Masuk</Link>
                <Link to="/register" className="btn-primary py-2">Daftar</Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 md:hidden"
            onClick={() => setMobileOpen((value) => !value)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? "x" : "="}
          </button>
        </div>

        {mobileOpen ? (
          <div className="mt-4 space-y-3 rounded-[2rem] border border-stone-200 bg-white p-4 shadow-soft md:hidden">
            <nav className="grid gap-2">
              <PublicNavLinks settings={settings} user={user} onClick={() => setMobileOpen(false)} />
            </nav>

            <div className="grid gap-3">
              <a href={waHref} target="_blank" rel="noreferrer" className="btn-primary w-full">Tanya via WA</a>
              {user ? (
                <>
                  <Link to="/account" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">{user.name}</Link>
                  <button onClick={logout} className="btn-secondary w-full">Keluar</button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">Masuk</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary w-full">Daftar</Link>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}

export function PaymentMethodList({ methods = [], compact = false, showcase = false }) {
  if (!methods.length) return null;

  const classes = showcase
    ? "grid gap-5 md:grid-cols-2 xl:grid-cols-3"
    : compact
      ? "grid gap-4 sm:grid-cols-2"
      : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

  return (
    <div className={classes}>
      {methods.map((method, index) => (
        <div
          key={method.id || method.name}
          className={`payment-card group overflow-hidden rounded-[1.8rem] border border-stone-200 bg-white/88 p-4 shadow-soft backdrop-blur ${showcase ? "min-h-[190px]" : ""}`}
          style={{ animationDelay: `${index * 70}ms` }}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-[1.3rem] border border-stone-200 bg-white p-2">
              <img src={resolveMediaUrl(method.image_url)} alt={method.name} className="h-10 w-10 object-contain" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-stone-900">{method.name}</p>
              {method.account_name ? <p className="truncate text-sm text-stone-500">{method.account_name}</p> : null}
              {method.account_number ? <p className="truncate text-sm font-semibold text-brand-600">{method.account_number}</p> : null}
            </div>
          </div>
          {method.notes ? <p className="mt-4 text-sm leading-6 text-stone-600">{method.notes}</p> : null}
        </div>
      ))}
    </div>
  );
}

export function PublicFooter({ settings }) {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-white/85 backdrop-blur">
      <div className="container-app grid gap-10 py-12 md:grid-cols-3">
        <div>
          <h3 className="font-display text-3xl text-brand-700">{settings?.site_name || "Mebel Jati Bintang"}</h3>
          <p className="mt-3 text-sm leading-7 text-stone-600">
            Katalog menampilkan contoh model. Pesanan tetap bisa menyesuaikan ukuran, bahan, warna, dan gaya ruangan.
          </p>
        </div>
        <div>
          <p className="font-semibold text-stone-900">Navigasi</p>
          <div className="mt-3 space-y-2 text-sm text-stone-600">
            <Link to="/catalog" className="block hover:text-brand-600">Katalog</Link>
            <Link to="/payment-methods" className="block hover:text-brand-600">Metode Bayar</Link>
            <Link to="/about" className="block hover:text-brand-600">Tentang Kami</Link>
            <Link to="/login" className="block hover:text-brand-600">Masuk</Link>
          </div>
        </div>
        <div>
          <p className="font-semibold text-stone-900">Kontak</p>
          <div className="mt-3 space-y-2 text-sm text-stone-600">
            <p>{settings?.address || "Alamat toko belum diatur."}</p>
            <p>{settings?.phone || "-"}</p>
            <p>{settings?.email || "-"}</p>
            {settings?.location_url ? <a href={settings.location_url} target="_blank" rel="noreferrer" className="font-semibold text-brand-600">{settings?.location_label || "Lihat lokasi"}</a> : null}
          </div>
        </div>
      </div>
    </footer>
  );
}

export function FloatingWhatsApp({ settings }) {
  const href = buildWhatsAppLink(settings?.phone, "Halo, saya ingin bertanya tentang mebel jati yang tersedia.");

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="pulse-soft fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-2xl text-white shadow-lg"
      aria-label="Chat WhatsApp"
      title="Chat WhatsApp"
    >
      <img src={resolveMediaUrl("/uploads/media/logo-wa.svg")} alt="WhatsApp" className="h-8 w-8" />
    </a>
  );
}

export function ProductCard({ product, compact = false }) {
  const href = buildWhatsAppLink(product.store_phone, `Halo, saya tertarik dengan ${product.name}. Saya ingin tanya ukuran, bahan, dan perkiraan harganya.`);

  return (
    <div className="product-card group perspective-card overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-soft transition duration-500 hover:-translate-y-2 hover:shadow-[0_28px_80px_rgba(42,27,12,0.18)]">
      <div className="relative overflow-hidden">
        <img src={resolveMediaUrl(product.image_url)} alt={product.name} className={`w-full object-cover transition duration-700 group-hover:scale-110 ${compact ? "h-64" : "h-72"}`} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,12,7,0.02)_18%,rgba(17,12,7,0.5)_100%)]" />
        <div className="absolute left-4 top-4">
          <span className="badge bg-white/90 text-brand-700">{product.category_name}</span>
        </div>
      </div>
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-2xl font-bold text-stone-900">{product.name}</h3>
            <div className="mt-3"><RatingStars value={product.average_rating} count={Number(product.review_count)} muted /></div>
          </div>
          <p className="rounded-2xl bg-brand-50 px-3 py-2 text-right text-sm font-semibold text-brand-700">
            Dari
            <br />
            {formatCurrency(product.price_from)}
          </p>
        </div>
        <p className={`mt-4 overflow-hidden text-sm leading-6 text-stone-600 ${compact ? "max-h-12" : "max-h-16"}`}>
          {product.short_description || "Model contoh yang masih bisa disesuaikan sesuai kebutuhan ruang."}
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link to={`/catalog/${product.slug}`} className="btn-secondary flex-1">Detail</Link>
          <a href={href} target="_blank" rel="noreferrer" className="btn-primary flex-1">Konsultasi</a>
        </div>
      </div>
    </div>
  );
}

function buildPageNumbers(page, totalPages) {
  const pages = [];
  for (let index = 1; index <= totalPages; index += 1) {
    if (index === 1 || index === totalPages || Math.abs(index - page) <= 1) {
      pages.push(index);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }
  return pages;
}

export function PaginationControls({ page, totalPages, totalItems, label = "data", onPageChange, compact = false }) {
  const pages = useMemo(() => buildPageNumbers(page, totalPages), [page, totalPages]);
  if (!totalItems || totalPages <= 1) return null;

  return (
    <div className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] border border-stone-200 bg-white/90 px-4 py-4 shadow-soft ${compact ? "text-sm" : ""}`}>
      <p className="text-sm text-stone-500">
        Menampilkan <span className="font-semibold text-stone-900">{label}</span>: {totalItems} item
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button className="pagination-btn" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Prev</button>
        {pages.map((item, index) => item === "..." ? (
          <span key={`dots-${index}`} className="px-2 text-sm text-stone-400">...</span>
        ) : (
          <button key={item} className={`pagination-btn ${item === page ? "pagination-btn-active" : ""}`} onClick={() => onPageChange(item)}>
            {item}
          </button>
        ))}
        <button className="pagination-btn" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next</button>
      </div>
    </div>
  );
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}
