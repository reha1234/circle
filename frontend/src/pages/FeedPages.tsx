// src/pages/FeedPages.tsx
import React from "react";
import CircleLayout from "../components/CircleLayout";
import CircleSidebar from "../components/CircleSidebar";
import CircleRightSidebar from "../components/CircleRightSidebar";
import Feed from "../features/posts/Feed"; // gunakan feed yg sudah ada (list posts)

const FeedPage: React.FC = () => {
  return (
    <CircleLayout
      left={<CircleSidebar />}
      center={
        <div className="space-y-6">
          {/* Header for center column */}
          <div className="p-4 bg-neutral-900 border-b border-neutral-800 rounded-xl">
            <h2 className="text-xl font-bold">Home</h2>
            <p className="text-sm text-gray-400">Your personalized feed</p>
          </div>

          {/* existing Feed component */}
          <Feed />
        </div>
      }
      right={<CircleRightSidebar />}
    />
  );
};

export default FeedPage;
