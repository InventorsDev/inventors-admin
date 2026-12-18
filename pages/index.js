import { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { User, Calendar, Stickynote, ShieldSlash } from "iconsax-reactjs";
import { toast } from "sonner";

import Layout from "@/layouts/main";

import ContentCard from "@/components/overview/ContentCard";
import PendingApprovalCard from "@/components/overview/PendingApprovalCard";
import DashboardStat from "@/components/overview/DashboardStat";
import StatChart from "@/components/overview/StatChart";
import LeadProfileModal from "@/components/overview/LeadProfileModal";
import ApprovalModal from "@/components/ApprovalModal";
import { APPROVAL_FILTERS, cleanUrl, normalizeStats } from "@/utils/approvals";
import { useAuth } from "@/contexts/AuthContext";
import { isAdmin } from "@/utils/roles";

const PAGE_SIZE = 8;

const getJson = async (url, init) => {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

const Home = () => {
  const { user } = useAuth();
  // Lead counts and the approvals queue are admin-only; everyone else sees blogs and events.
  const admin = isAdmin(user);

  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState("");

  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [queue, setQueue] = useState({ items: [], total: 0 });
  const [queueState, setQueueState] = useState({ loading: true, error: "" });

  const [confirm, setConfirm] = useState(null); // { item, isApproval }
  const [acting, setActing] = useState(false);
  const [profileItem, setProfileItem] = useState(null);

  const loadStats = useCallback(async () => {
    try {
      setStats(normalizeStats(await getJson("/api/dashboard/stats")));
      setStatsError("");
    } catch (err) {
      setStatsError(err.message);
    }
  }, []);

  const loadQueue = useCallback(async () => {
    setQueueState({ loading: true, error: "" });
    try {
      const params = new URLSearchParams({ page, limit: PAGE_SIZE, type: filter });
      const data = await getJson(`/api/approvals?${params}`);
      setQueue({ items: data.items ?? [], total: data.total ?? 0 });
      setQueueState({ loading: false, error: "" });
    } catch (err) {
      setQueueState({ loading: false, error: err.message });
    }
  }, [page, filter]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (admin) loadQueue();
  }, [admin, loadQueue]);

  const totalPages = Math.max(1, Math.ceil(queue.total / PAGE_SIZE));

  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
  };

  const handleConfirm = async (reason) => {
    const { item, isApproval } = confirm;
    setActing(true);
    try {
      const data = await getJson(`/api/approvals/${encodeURIComponent(item.id)}`, {
        method: isApproval ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: item.type, ...(reason && { reason }) }),
      });
      toast.success(data.message || (isApproval ? "Approved" : "Rejected"));
      setConfirm(null);
      // Go back a page if this emptied the current one.
      if (queue.items.length === 1 && page > 1) setPage((p) => p - 1);
      else loadQueue();
      loadStats();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setActing(false);
    }
  };

  const ask = (item, isApproval) => () => setConfirm({ item, isApproval });

  const s = stats;
  const fmt = (v) => (s ? v : "–");

  return (
    <>
      <Head>
        <title>Overview | Inventors</title>
      </Head>
      <main>
        <section className="grid grid-cols-3 gap-4">
          <div className="col-span-3">
            <section className="p-3 bg-[#CCF0EA] rounded-xl">
              <div className={`grid gap-4 ${admin ? "md:grid-cols-4" : "md:grid-cols-2"}`}>
                {admin && (
                  <DashboardStat
                    icon={<User size="25" variant="Bold" />}
                    title="Leads"
                    stats={`Total: ${fmt(s?.leads.total)} Pending: ${fmt(s?.leads.pending)}`}
                    variant="amber"
                  />
                )}
                <DashboardStat
                  icon={<Calendar size="25" variant="Bold" />}
                  title="Events"
                  stats={`Upcoming: ${fmt(s?.events.upcoming)} Pending: ${fmt(s?.events.pending)}`}
                  variant="teal"
                />
                <DashboardStat
                  icon={<Stickynote size="25" variant="Bold" />}
                  title="Blogs"
                  stats={`Published: ${fmt(s?.blogs.published)} Pending: ${fmt(s?.blogs.pending)}`}
                  variant="orange"
                />
                {admin && (
                  <DashboardStat
                    icon={<ShieldSlash size="25" />}
                    title="Deactivated"
                    stats={`Total: ${fmt(s?.deactivated.total)}`}
                    variant="gray"
                    badge="Activate"
                  />
                )}
              </div>
              {statsError && admin && (
                <p className="text-sm text-red-600 mt-3" role="alert">
                  Couldn&apos;t load stats: {statsError}
                </p>
              )}
            </section>

            {admin && (
            <section className="mt-10">
              <div className="flex flex-wrap gap-4 justify-between items-center">
                <div className="flex items-center gap-4">
                  <h2 className="text-2xl font-bold">Pending approvals</h2>
                  <Link
                    href="/inventors/invite"
                    className="text-sm text-primaryGreen bg-mintGreen px-3 py-1.5 rounded-full flex items-center gap-1"
                  >
                    <Icon icon="mdi:account-plus-outline" /> Nominate lead
                  </Link>
                </div>
                <div className="flex items-center gap-3">
                  <div role="tablist" aria-label="Filter approvals" className="flex gap-1 bg-white rounded-lg p-1">
                    {APPROVAL_FILTERS.map((f) => (
                      <button
                        key={f.value}
                        role="tab"
                        aria-selected={filter === f.value}
                        onClick={() => changeFilter(f.value)}
                        className={`text-sm px-3 py-1.5 rounded-md ${
                          filter === f.value ? "bg-primaryGreen text-white" : "text-gray-600"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <nav className="flex items-center gap-2" aria-label="Pagination controls">
                    <button
                      className="border-[1.5px] border-gray-400 text-gray-500 p-2 rounded-lg disabled:opacity-40"
                      onClick={() => setPage((p) => p - 1)}
                      disabled={page <= 1 || queueState.loading}
                      aria-label="Previous page"
                    >
                      <Icon icon="lucide:chevron-left" className="text-xl" />
                    </button>
                    <span className="text-sm text-gray-500 tabular-nums">
                      {page} / {totalPages}
                    </span>
                    <button
                      className="border-[1.5px] border-gray-400 text-gray-500 p-2 rounded-lg disabled:opacity-40"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={page >= totalPages || queueState.loading}
                      aria-label="Next page"
                    >
                      <Icon icon="lucide:chevron-right" className="text-xl" />
                    </button>
                  </nav>
                </div>
              </div>

              <section className="mt-10 bg-white p-4 rounded-xl min-h-[200px]">
                {queueState.loading ? (
                  <p className="text-sm text-gray-500">Loading pending approvals...</p>
                ) : queueState.error ? (
                  <div className="text-sm text-red-600" role="alert">
                    {queueState.error}{" "}
                    <button className="underline" onClick={loadQueue}>
                      Retry
                    </button>
                  </div>
                ) : queue.items.length === 0 ? (
                  <p className="text-sm text-gray-500">Nothing waiting for approval.</p>
                ) : (
                  <div className="grid md:grid-cols-4 gap-5">
                    {queue.items.map((item) => (
                      <div className="mb-5" key={`${item.type}-${item.id}`}>
                        {item.type === "lead" ? (
                          <PendingApprovalCard
                            item={item}
                            disabled={acting}
                            onApprove={ask(item, true)}
                            onDelete={ask(item, false)}
                            onView={() => setProfileItem(item)}
                          />
                        ) : (
                          <ContentCard
                            item={item}
                            disabled={acting}
                            onApprove={ask(item, true)}
                            onDelete={ask(item, false)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </section>
            )}

            <section className="grid md:grid-cols-3 mt-10">
              <div className="col-span-2">
                <StatChart />
              </div>
            </section>
          </div>
        </section>
      </main>

      {admin && confirm && (
        <ApprovalModal
          isApproval={confirm.isApproval}
          userName={confirm.item.title}
          picture={cleanUrl(confirm.item.avatar_url ?? confirm.item.thumbnail_url)}
          subject={confirm.item.type === "lead" ? "lead" : confirm.item.type}
          askReason
          loading={acting}
          onConfirm={handleConfirm}
          handleCloseApprovalModal={() => !acting && setConfirm(null)}
        />
      )}

      {admin && profileItem && (
        <LeadProfileModal
          userId={profileItem.userId ?? profileItem.id}
          fallback={{
            title: profileItem.title,
            role: profileItem.role,
            email: profileItem.email,
            avatar: cleanUrl(profileItem.avatar_url),
          }}
          onClose={() => setProfileItem(null)}
        />
      )}
    </>
  );
};

Home.getLayout = function getLayout(page) {
  return <Layout>{page}</Layout>;
};

export default Home;
