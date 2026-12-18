import { useEffect, useState } from "react";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { profileFromUser } from "@/utils/approvals";

/** Full applicant / nominee profile from GET /api/v1/users/:id. */
export default function LeadProfileModal({ userId, fallback, onClose }) {
  const [state, setState] = useState({ loading: true, error: "", profile: null });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, error: "", profile: null });
    fetch(`/api/users/${encodeURIComponent(userId)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || "Could not load profile");
        if (!cancelled) setState({ loading: false, error: "", profile: profileFromUser(data) });
      })
      .catch((err) => !cancelled && setState({ loading: false, error: err.message, profile: null }));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const p = state.profile;
  const name = p?.name || fallback?.title || "Lead";
  const photo = p?.photo || fallback?.avatar;

  const rows = p
    ? [
        ["Email", p.email || fallback?.email],
        ["Phone", p.phone],
        ["Location", p.location],
        ["Job title", p.jobTitle],
        ["Company", p.company],
        ["Experience", p.yearsOfExperience != null && `${p.yearsOfExperience} years`],
        ["Primary skill", p.primarySkill],
        ["Secondary skill", p.secondarySkill],
        ["Technologies", p.technologies.join(", ")],
        ["Interests", p.interestAreas.join(", ")],
      ].filter(([, v]) => v)
    : [];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${name} profile`}
        className="relative bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 space-y-5"
      >
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
          onClick={onClose}
          aria-label="Close"
        >
          <Icon icon="mdi:close" className="text-2xl" />
        </button>

        <div className="flex items-center gap-4">
          <Image
            src={photo || "/images/profile-image.png"}
            alt={name}
            width={72}
            height={72}
            className="rounded-full w-[72px] h-[72px] object-cover"
            unoptimized={Boolean(photo)}
          />
          <div>
            <h2 className="text-xl font-semibold">{name}</h2>
            {fallback?.role && <p className="text-sm text-gray-500">{fallback.role}</p>}
          </div>
        </div>

        {state.loading && <p className="text-sm text-gray-500">Loading profile...</p>}
        {state.error && (
          <p className="text-sm text-red-600" role="alert">
            {state.error}
          </p>
        )}

        {p?.summary && <p className="text-sm text-gray-700">{p.summary}</p>}

        {rows.length > 0 && (
          <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-gray-500">{label}</dt>
                <dd className="text-gray-800 break-words">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {p?.links.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {p.links.map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm px-3 py-1 rounded-full bg-mintGreen text-primaryGreen"
              >
                {label}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
