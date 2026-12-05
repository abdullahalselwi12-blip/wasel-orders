import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import "./App.css";

type Status = "Ø¬Ø¯ÙŠØ¯" | "ÙÙŠ Ø§Ù„Ø·Ø±ÙŠÙ‚" | "ØªÙ… Ø§Ù„ØªÙˆØµÙŠÙ„";
type Filter = "all" | Status;
type SortType = "date-desc" | "date-asc" | "amount-desc" | "amount-asc";

type Order = {
  id: string;
  customer: string;
  amount: number;
  date: string;
  status: Status;
};

function App() {
  const lastScrollY = useRef(0);

  useEffect(() => {
    const sidebar = document.querySelector(".sidebar");
    if (!sidebar) return;

    const handleScroll = () => {
      if (window.innerWidth > 768) return;

      const currentY = window.scrollY;

      if (currentY < 80) {
        sidebar.classList.remove("mobile-header-hidden");
      } else if (currentY > lastScrollY.current + 5) {
        sidebar.classList.add("mobile-header-hidden");
      } else if (currentY < lastScrollY.current - 5) {
        sidebar.classList.remove("mobile-header-hidden");
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortType>("date-desc");
  const [filter, setFilter] = useState<Filter>("all");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(false);

    try {
      const response = await fetch("/orders.json");
      if (!response.ok) throw new Error("Loading failed");

      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid data");

      setOrders(data as Order[]);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const counts = useMemo(() => ({
    total: orders.length,
    fresh: orders.filter(o => o.status === "Ø¬Ø¯ÙŠØ¯").length,
    transit: orders.filter(o => o.status === "ÙÙŠ Ø§Ù„Ø·Ø±ÙŠÙ‚").length,
    delivered: orders.filter(o => o.status === "ØªÙ… Ø§Ù„ØªÙˆØµÙŠÙ„").length,
  }), [orders]);

  const filteredOrders = useMemo(() => {
    return orders
      .filter(order => filter === "all" || order.status === filter)
      .filter(order =>
        order.customer.toLowerCase().includes(search.trim().toLowerCase()) ||
        order.id.toLowerCase().includes(search.trim().toLowerCase())
      )
      .sort((a, b) => {
        switch (sort) {
          case "date-asc": return a.date.localeCompare(b.date);
          case "date-desc": return b.date.localeCompare(a.date);
          case "amount-asc": return a.amount - b.amount;
          case "amount-desc": return b.amount - a.amount;
        }
      });
  }, [orders, filter, search, sort]);

  const formatMoney = (amount: number) =>
    new Intl.NumberFormat("ar-YE").format(amount) + " Ø±.ÙŠ";

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("ar-YE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(date + "T12:00:00"));

  const cards = [
    {
      key: "all" as Filter,
      title: "Ø¥Ø¬Ù…Ø§Ù„ÙŠ Ø§Ù„Ø·Ù„Ø¨Ø§Øª",
      count: counts.total,
      description: "Ø¬Ù…ÙŠØ¹ Ø§Ù„Ø·Ù„Ø¨Ø§Øª Ø§Ù„Ù…Ø³Ø¬Ù„Ø©",
      icon: "â–¦",
      color: "purple",
    },
    {
      key: "Ø¬Ø¯ÙŠØ¯" as Filter,
      title: "Ø·Ù„Ø¨Ø§Øª Ø¬Ø¯ÙŠØ¯Ø©",
      count: counts.fresh,
      description: "Ø¨Ø§Ù†ØªØ¸Ø§Ø± Ø§Ù„Ù…Ø¹Ø§Ù„Ø¬Ø©",
      icon: "â—·",
      color: "orange",
    },
    {
      key: "ÙÙŠ Ø§Ù„Ø·Ø±ÙŠÙ‚" as Filter,
      title: "ÙÙŠ Ø§Ù„Ø·Ø±ÙŠÙ‚",
      count: counts.transit,
      description: "Ø·Ù„Ø¨Ø§Øª Ù‚ÙŠØ¯ Ø§Ù„ØªÙˆØµÙŠÙ„",
      icon: "âžœ",
      color: "blue",
    },
    {
      key: "ØªÙ… Ø§Ù„ØªÙˆØµÙŠÙ„" as Filter,
      title: "ØªÙ… Ø§Ù„ØªÙˆØµÙŠÙ„",
      count: counts.delivered,
      description: "Ø·Ù„Ø¨Ø§Øª Ù…ÙƒØªÙ…Ù„Ø©",
      icon: "âœ“",
      color: "green",
    },
  ];

  return (
    <div className="app-shell" dir="rtl">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">Ùˆ</div>
          <div>
            <h2>ÙˆØµÙ‘Ù„</h2>
            <span>Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„ØªÙˆØµÙŠÙ„</span>
          </div>
        </div>

        <div className="sidebar-label">Ø§Ù„Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©</div>
        <div className="nav-item active">
          <span>â–¦</span> Ø§Ù„Ø·Ù„Ø¨Ø§Øª
        </div>

        <div className="sidebar-note">
          <span className="online-dot" />
          Ø§Ù„Ù†Ø¸Ø§Ù… ÙŠØ¹Ù…Ù„
        </div>

        <div className="sidebar-footer">
          <div className="avatar">Ù…</div>
          <div>
            <strong>Ù…Ø¯ÙŠØ± Ø§Ù„Ù†Ø¸Ø§Ù…</strong>
            <span>Ù…ÙˆØ¸Ù Ø§Ù„ØªÙˆØµÙŠÙ„</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ© / Ø§Ù„Ø·Ù„Ø¨Ø§Øª</div>
            <h1>Ø¥Ø¯Ø§Ø±Ø© Ø§Ù„Ø·Ù„Ø¨Ø§Øª</h1>
            <p>ØªØ§Ø¨Ø¹ Ø¬Ù…ÙŠØ¹ Ø·Ù„Ø¨Ø§Øª Ø§Ù„ØªÙˆØµÙŠÙ„ Ù…Ù† Ù…ÙƒØ§Ù† ÙˆØ§Ø­Ø¯.</p>
          </div>
          <div className="header-date">
            <span className="online-dot" /> Ù…Ø¨Ø§Ø´Ø±
          </div>
        </header>

        <section className="stats-grid">
          {cards.map(card => (
            <button
              key={card.key}
              type="button"
              className={`stat-card ${card.color} ${
                filter === card.key ? "selected" : ""
              }`}
              onClick={() => setFilter(card.key)}
              aria-pressed={filter === card.key}
            >
              <div className={`stat-icon ${card.color}`}>
                {card.icon}
              </div>
              <span className="stat-title">{card.title}</span>
              <strong>{card.count}</strong>
              <small>{card.description}</small>
              {filter === card.key && (
                <span className="selected-indicator">âœ“ Ù…Ø­Ø¯Ø¯</span>
              )}
            </button>
          ))}
        </section>

        <section className="orders-section">
          <div className="section-heading">
            <div>
              <h2>Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ø·Ù„Ø¨Ø§Øª</h2>
              <p>
                {filter === "all"
                  ? "Ø¬Ù…ÙŠØ¹ Ø·Ù„Ø¨Ø§Øª Ø§Ù„Ø¹Ù…Ù„Ø§Ø¡ ÙˆØªÙØ§ØµÙŠÙ„ Ø§Ù„ØªÙˆØµÙŠÙ„"
                  : `Ø¹Ø±Ø¶ Ø·Ù„Ø¨Ø§Øª ${filter} ÙÙ‚Ø·`}
              </p>
            </div>
            <span className="orders-count">
              {filteredOrders.length} Ø·Ù„Ø¨
            </span>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <span>âŒ•</span>
              <input
                type="search"
                placeholder="Ø§Ø¨Ø­Ø« Ø¨Ø§Ø³Ù… Ø§Ù„Ø²Ø¨ÙˆÙ† Ø£Ùˆ Ø±Ù‚Ù… Ø§Ù„Ø·Ù„Ø¨..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              value={sort}
              onChange={e => setSort(e.target.value as SortType)}
              aria-label="ØªØ±ØªÙŠØ¨ Ø§Ù„Ø·Ù„Ø¨Ø§Øª"
            >
              <option value="date-desc">Ø§Ù„Ø£Ø­Ø¯Ø« ØªØ§Ø±ÙŠØ®Ø§Ù‹</option>
              <option value="date-asc">Ø§Ù„Ø£Ù‚Ø¯Ù… ØªØ§Ø±ÙŠØ®Ø§Ù‹</option>
              <option value="amount-desc">Ø§Ù„Ø£Ø¹Ù„Ù‰ Ù…Ø¨Ù„ØºØ§Ù‹</option>
              <option value="amount-asc">Ø§Ù„Ø£Ù‚Ù„ Ù…Ø¨Ù„ØºØ§Ù‹</option>
            </select>
          </div>

          {filter !== "all" && (
            <button className="clear-filter" onClick={() => setFilter("all")}>
              Ø¹Ø±Ø¶ Ø¬Ù…ÙŠØ¹ Ø§Ù„Ø·Ù„Ø¨Ø§Øª â†
            </button>
          )}

          <div className="table-wrapper">
            {loading ? (
              <div className="state-message">
                <div className="spinner" />
                <strong>Ø¬Ø§Ø±Ù ØªØ­Ù…ÙŠÙ„ Ø§Ù„Ø·Ù„Ø¨Ø§Øª...</strong>
                <span>ÙŠØ±Ø¬Ù‰ Ø§Ù„Ø§Ù†ØªØ¸Ø§Ø± Ù‚Ù„ÙŠÙ„Ø§Ù‹</span>
              </div>
            ) : error ? (
              <div className="state-message error-state">
                <div className="state-symbol">!</div>
                <strong>ØªØ¹Ø°Ø± ØªØ­Ù…ÙŠÙ„ Ø§Ù„Ø·Ù„Ø¨Ø§Øª</strong>
                <span>Ø­Ø¯Ø« Ø®Ø·Ø£ Ø£Ø«Ù†Ø§Ø¡ Ø¬Ù„Ø¨ Ø§Ù„Ø¨ÙŠØ§Ù†Ø§Øª.</span>
                <button className="retry-btn" onClick={() => void fetchOrders()}>
                  Ø¥Ø¹Ø§Ø¯Ø© Ø§Ù„Ù…Ø­Ø§ÙˆÙ„Ø© â†»
                </button>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="state-message">
                <div className="state-symbol">âŒ•</div>
                <strong>Ù„Ø§ ØªÙˆØ¬Ø¯ Ù†ØªØ§Ø¦Ø¬</strong>
                <span>Ù„Ù… Ù†Ø¹Ø«Ø± Ø¹Ù„Ù‰ Ø·Ù„Ø¨Ø§Øª ØªØ·Ø§Ø¨Ù‚ Ø§Ù„Ø¨Ø­Ø« Ø£Ùˆ Ø§Ù„ØªØµÙÙŠØ©.</span>
                <button
                  className="retry-btn"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                >
                  Ø¹Ø±Ø¶ Ø¬Ù…ÙŠØ¹ Ø§Ù„Ø·Ù„Ø¨Ø§Øª
                </button>
              </div>
            ) : (
              <>
                <table>
                  <thead>
                    <tr>
                      <th>Ø±Ù‚Ù… Ø§Ù„Ø·Ù„Ø¨</th>
                      <th>Ø§Ø³Ù… Ø§Ù„Ø²Ø¨ÙˆÙ†</th>
                      <th>Ø§Ù„Ù…Ø¨Ù„Øº</th>
                      <th>Ø§Ù„ØªØ§Ø±ÙŠØ®</th>
                      <th>Ø­Ø§Ù„Ø© Ø§Ù„Ø·Ù„Ø¨</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr key={order.id}>
                        <td className="order-id">{order.id}</td>
                        <td className="customer-name">{order.customer}</td>
                        <td className="amount">{formatMoney(order.amount)}</td>
                        <td>{formatDate(order.date)}</td>
                        <td>
                          <span className={`status ${
                            order.status === "Ø¬Ø¯ÙŠØ¯"
                              ? "status-new"
                              : order.status === "ÙÙŠ Ø§Ù„Ø·Ø±ÙŠÙ‚"
                                ? "status-transit"
                                : "status-delivered"
                          }`}>
                            <span className="status-dot" />
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mobile-orders">
                  {filteredOrders.map(order => (
                    <article className="mobile-order-card" key={order.id}>
                      <div className="mobile-order-top">
                        <span className="order-id">{order.id}</span>
                        <span className={`status ${
                          order.status === "Ø¬Ø¯ÙŠØ¯"
                            ? "status-new"
                            : order.status === "ÙÙŠ Ø§Ù„Ø·Ø±ÙŠÙ‚"
                              ? "status-transit"
                              : "status-delivered"
                        }`}>
                          <span className="status-dot" />
                          {order.status}
                        </span>
                      </div>
                      <h3>{order.customer}</h3>
                      <div className="mobile-order-details">
                        <span>Ø§Ù„Ù…Ø¨Ù„Øº</span>
                        <strong>{formatMoney(order.amount)}</strong>
                      </div>
                      <div className="mobile-order-details">
                        <span>Ø§Ù„ØªØ§Ø±ÙŠØ®</span>
                        <span>{formatDate(order.date)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>

          {!loading && !error && (
            <div className="table-footer">
              <span>Ø¹Ø±Ø¶ {filteredOrders.length} Ù…Ù† Ø£ØµÙ„ {orders.length} Ø·Ù„Ø¨</span>
              <button onClick={() => setFilter("all")}>
                ÙˆØµÙ‘Ù„ Â© 2026
              </button>
            </div>
          )}
        </section>

        <footer className="page-footer">
          ØµÙÙ…Ù… Ù†Ø¸Ø§Ù… ÙˆØµÙ‘Ù„ Ù„ØªØ³Ù‡ÙŠÙ„ Ù…ØªØ§Ø¨Ø¹Ø© Ø·Ù„Ø¨Ø§Øª Ø§Ù„ØªÙˆØµÙŠÙ„ ÙˆØ¥Ø¯Ø§Ø±ØªÙ‡Ø§.
        </footer>
      </main>
    </div>
  );
}

export default App;

