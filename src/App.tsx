import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import "./App.css";

type Status = "جديد" | "في الطريق" | "تم التوصيل";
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
    fresh: orders.filter(o => o.status === "جديد").length,
    transit: orders.filter(o => o.status === "في الطريق").length,
    delivered: orders.filter(o => o.status === "تم التوصيل").length,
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
    new Intl.NumberFormat("ar-YE").format(amount) + " ر.ي";

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("ar-YE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(date + "T12:00:00"));

  const cards = [
    {
      key: "all" as Filter,
      title: "إجمالي الطلبات",
      count: counts.total,
      description: "جميع الطلبات المسجلة",
      icon: "▦",
      color: "purple",
    },
    {
      key: "جديد" as Filter,
      title: "طلبات جديدة",
      count: counts.fresh,
      description: "بانتظار المعالجة",
      icon: "◷",
      color: "orange",
    },
    {
      key: "في الطريق" as Filter,
      title: "في الطريق",
      count: counts.transit,
      description: "طلبات قيد التوصيل",
      icon: "➜",
      color: "blue",
    },
    {
      key: "تم التوصيل" as Filter,
      title: "تم التوصيل",
      count: counts.delivered,
      description: "طلبات مكتملة",
      icon: "✓",
      color: "green",
    },
  ];

  return (
    <div className="app-shell" dir="rtl">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">و</div>
          <div>
            <h2>وصّل</h2>
            <span>إدارة التوصيل</span>
          </div>
        </div>

        <div className="sidebar-label">القائمة الرئيسية</div>
        <div className="nav-item active">
          <span>▦</span> الطلبات
        </div>

        <div className="sidebar-note">
          <span className="online-dot" />
          النظام يعمل
        </div>

        <div className="sidebar-footer">
          <div className="avatar">م</div>
          <div>
            <strong>مدير النظام</strong>
            <span>موظف التوصيل</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">الرئيسية / الطلبات</div>
            <h1>إدارة الطلبات</h1>
            <p>تابع جميع طلبات التوصيل من مكان واحد.</p>
          </div>
          <div className="header-date">
            <span className="online-dot" /> مباشر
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
                <span className="selected-indicator">✓ محدد</span>
              )}
            </button>
          ))}
        </section>

        <section className="orders-section">
          <div className="section-heading">
            <div>
              <h2>قائمة الطلبات</h2>
              <p>
                {filter === "all"
                  ? "جميع طلبات العملاء وتفاصيل التوصيل"
                  : `عرض طلبات ${filter} فقط`}
              </p>
            </div>
            <span className="orders-count">
              {filteredOrders.length} طلب
            </span>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <span>⌕</span>
              <input
                type="search"
                placeholder="ابحث باسم الزبون أو رقم الطلب..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              value={sort}
              onChange={e => setSort(e.target.value as SortType)}
              aria-label="ترتيب الطلبات"
            >
              <option value="date-desc">الأحدث تاريخاً</option>
              <option value="date-asc">الأقدم تاريخاً</option>
              <option value="amount-desc">الأعلى مبلغاً</option>
              <option value="amount-asc">الأقل مبلغاً</option>
            </select>
          </div>

          {filter !== "all" && (
            <button className="clear-filter" onClick={() => setFilter("all")}>
              عرض جميع الطلبات ←
            </button>
          )}

          <div className="table-wrapper">
            {loading ? (
              <div className="state-message">
                <div className="spinner" />
                <strong>جارٍ تحميل الطلبات...</strong>
                <span>يرجى الانتظار قليلاً</span>
              </div>
            ) : error ? (
              <div className="state-message error-state">
                <div className="state-symbol">!</div>
                <strong>تعذر تحميل الطلبات</strong>
                <span>حدث خطأ أثناء جلب البيانات.</span>
                <button className="retry-btn" onClick={() => void fetchOrders()}>
                  إعادة المحاولة ↻
                </button>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="state-message">
                <div className="state-symbol">⌕</div>
                <strong>لا توجد نتائج</strong>
                <span>لم نعثر على طلبات تطابق البحث أو التصفية.</span>
                <button
                  className="retry-btn"
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                >
                  عرض جميع الطلبات
                </button>
              </div>
            ) : (
              <>
                <table>
                  <thead>
                    <tr>
                      <th>رقم الطلب</th>
                      <th>اسم الزبون</th>
                      <th>المبلغ</th>
                      <th>التاريخ</th>
                      <th>حالة الطلب</th>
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
                            order.status === "جديد"
                              ? "status-new"
                              : order.status === "في الطريق"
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
                          order.status === "جديد"
                            ? "status-new"
                            : order.status === "في الطريق"
                              ? "status-transit"
                              : "status-delivered"
                        }`}>
                          <span className="status-dot" />
                          {order.status}
                        </span>
                      </div>
                      <h3>{order.customer}</h3>
                      <div className="mobile-order-details">
                        <span>المبلغ</span>
                        <strong>{formatMoney(order.amount)}</strong>
                      </div>
                      <div className="mobile-order-details">
                        <span>التاريخ</span>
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
              <span>عرض {filteredOrders.length} من أصل {orders.length} طلب</span>
              <button onClick={() => setFilter("all")}>
                وصّل © 2026
              </button>
            </div>
          )}
        </section>

        <footer className="page-footer">
          صُمم نظام وصّل لتسهيل متابعة طلبات التوصيل وإدارتها.
        </footer>
      </main>
    </div>
  );
}

export default App;

