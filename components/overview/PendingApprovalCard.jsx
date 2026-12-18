import Image from "next/image";
import { Icon } from "@iconify/react";
import { Profile } from "iconsax-reactjs";
import { cleanUrl } from "@/utils/approvals";

/** Pending lead (application or accepted nomination) from the V2 queue. */
const PendingApprovalCard = ({ item, onApprove, onDelete, onView, disabled = false }) => {
  const avatar = cleanUrl(item.avatar_url);

  return (
    <div className="border-2 rounded-xl flex flex-col justify-between items-center border-gray-300 p-4 space-y-6 h-full">
      <div className="flex flex-col items-center">
        {avatar ? (
          <Image
            src={avatar}
            alt={item.title}
            width={112}
            height={112}
            className="rounded-full h-28 w-28 object-cover"
            unoptimized
          />
        ) : (
          <div className="rounded-full h-28 w-28 flex items-center justify-center bg-gray-300">
            <Profile size={40} className="text-white" variant="Bold" />
          </div>
        )}
        <div className="mt-7">
          <span className="flex items-center justify-center text-base px-4 py-2 rounded-full text-amber-600 bg-amber-100">
            <Profile size={20} className="mr-2" variant="Bold" />
            Lead
          </span>
        </div>
      </div>
      <div>
        <p className="text-2xl font-semibold text-center">{item.title}</p>
        <div className="text-sm text-gray-400 text-center break-all">
          {[item.role, item.email].filter(Boolean).join(" • ")}
        </div>
        {onView && (
          <button
            className="mt-2 w-full text-sm text-primaryGreen underline"
            onClick={onView}
          >
            View full profile
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 w-full">
        <button
          className="flex-1 flex items-center justify-center bg-teal-600 hover:bg-primaryGreen text-white text-base font-medium px-4 py-3 rounded-md transition disabled:opacity-60"
          onClick={onApprove}
          disabled={disabled}
        >
          <Icon icon="solar:verified-check-linear" className="mr-3 text-2xl" />
          Approve
        </button>
        <button
          className="p-2 text-red-500 hover:text-red-600 transition disabled:opacity-60"
          onClick={onDelete}
          disabled={disabled}
          aria-label="Reject lead"
        >
          <Icon icon="fluent:delete-24-regular" className="text-2xl" />
        </button>
      </div>
    </div>
  );
};

export default PendingApprovalCard;
