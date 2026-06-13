"use client";

import { User } from "@/types/auth";
import Avatar from "@/components/Avatar";

interface ProfileCardProps {
  student: User;
}

export default function ProfileCard({ student }: ProfileCardProps) {
  return (
    <div className="card bg-base-200 border border-base-300 shadow-sm overflow-hidden">
      {/* Avatar */}
      <div className="card-body items-center text-center gap-3 pb-4">
        <Avatar
          photoUrl={student.photo_url}
          name={student.full_name}
          size="lg"
          className="border-2 border-primary/30"
        />
        <div>
          <h2 className="font-heading text-base font-semibold text-base-content">{student.full_name}</h2>
          <p className="text-xs font-mono text-base-content/50 mt-0.5">{student.registration_id}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="border-t border-base-300 px-5 py-4 flex flex-col gap-2 font-mono text-xs">
        <div className="flex justify-between py-1">
          <span className="text-base-content/50">DEPARTMENT</span>
          <span className="text-right truncate max-w-[150px] font-medium text-base-content">{student.department || "N/A"}</span>
        </div>
        <div className="flex justify-between py-1">
          <span className="text-base-content/50">COLLEGE</span>
          <span className="text-right truncate max-w-[150px] font-medium text-base-content">{student.college_name || "N/A"}</span>
        </div>
        <div className="flex justify-between py-1">
          <span className="text-base-content/50">YEAR</span>
          <span className="font-medium text-base-content">{student.year ? `${student.year} Year` : "N/A"}</span>
        </div>
      </div>
    </div>
  );
}
