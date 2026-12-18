import { Icon } from "@iconify/react";
import { MenuBoard } from "iconsax-reactjs";
import Image from "next/image";
import { cleanUrl } from "@/utils/approvals";

/** Pending blog or event from GET /api/v2/approvals/pending. */
const ContentCard = ({ item, onApprove, onDelete, disabled = false }) => {
  const isBlog = item.type === "blog";
  const label = isBlog ? "Blog" : "Event";
  const person = isBlog ? item.author : item.organizer;
  const image = cleanUrl(item.thumbnail_url);
  const avatar = cleanUrl(person?.avatar_url);
  const title = item.title || label;

  const icon = isBlog ? (
    <Icon icon={"mdi:rss"} className="mr-2 text-lg" />
  ) : (
    <MenuBoard size={20} className="mr-2" variant="Bold" />
  );

  const meta = isBlog
    ? [person?.role, item.metadata?.read_time]
    : [item.metadata?.date, person?.platform, item.metadata?.time];

  return (
    <div className="bg-white rounded-xl space-y-6">
      {image ? (
        <Image
          src={image}
          alt={title}
          width={400}
          height={192}
          className="h-48 w-full object-cover rounded-xl"
          unoptimized
        />
      ) : (
        <div className="h-48 bg-gray-300 rounded-md" />
      )}
      <div className="flex items-center justify-between">
        <span
          className={`flex items-center text-sm px-4 py-2 rounded-full ${
            isBlog
              ? "text-orange-600 bg-orange-100"
              : "text-primaryGreen bg-mintGreen"
          }`}
        >
          {icon}
          {label}
        </span>
        <div className="flex items-center space-x-2">
          <button
            className="hover:bg-primaryGreen bg-teal-600 text-white text-md px-4 py-2 rounded-md disabled:opacity-60"
            onClick={onApprove}
            disabled={disabled}
          >
            Approve
          </button>
          <button
            className="p-2 text-red-500 hover:text-red-600 disabled:opacity-60"
            onClick={onDelete}
            disabled={disabled}
            aria-label={`Reject ${label.toLowerCase()}`}
          >
            <Icon icon="fluent:delete-24-regular" className="text-xl" />
          </button>
        </div>
      </div>
      <div className="py-5 text-lg font-medium text-gray-800 leading-snug" title={title}>
        {title.length > 60 ? title.slice(0, 57) + "..." : title}
      </div>
      <div className="flex items-center space-x-3">
        <Image
          src={avatar || "/images/profile-image.png"}
          alt={person?.name || "Author"}
          width={40}
          height={40}
          className="w-10 h-10 bg-orange-400 rounded-full object-cover"
          unoptimized={Boolean(avatar)}
        />
        <div className="text-base text-gray-800">
          <div className="font-semibold">{person?.name || "Unknown"}</div>
          <div className="text-sm text-gray-400">
            {meta.filter(Boolean).join(" • ")}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentCard;
