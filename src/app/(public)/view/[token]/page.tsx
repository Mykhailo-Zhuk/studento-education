import GroupView from "@/components/public/GroupView";
import PublicTopBar from "@/components/public/PublicTopBar";
import StudentView from "@/components/public/StudentView";
import type { GroupBundle, StudentBundle } from "@/lib/types";
import { loadPublicViewData } from "@/lib/view-data";

export const dynamic = "force-dynamic";

interface Params {
  params: Promise<{ token: string }>;
}

export default async function ViewPage({ params }: Params) {
  const { token } = await params;
  const result = await loadPublicViewData(token);

  if ("error" in result) {
    return (
      <div className="min-h-screen bg-bg-dark flex flex-col">
        <PublicTopBar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center px-4">
            <h1 className="text-white text-[32px] font-bold mb-2">Access Expired</h1>
            <p className="text-text-muted text-[16px]">
              This link has expired or is invalid. Please ask your instructor for a new link.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const data = result.data;
  const isGroup = "type" in data && (data as GroupBundle).type === "group";
  const expiresAt = isGroup
    ? (data as GroupBundle).expiresAt
    : (data as StudentBundle).expiresAt;

  return (
    <div className="min-h-screen bg-bg-dark flex flex-col">
      <PublicTopBar expiresAt={expiresAt} />
      {isGroup ? (
        <GroupView token={token} data={data as GroupBundle} />
      ) : (
        <StudentView {...(data as StudentBundle)} shareToken={token} />
      )}
    </div>
  );
}
