import React from "react";
import CircleLayout from "../components/CircleLayout";
import CircleSidebar from "../components/CircleSidebar";
import CircleRightSidebar from "../components/CircleRightSidebar";

const Explore: React.FC = () => {
  return (
    <CircleLayout
      left={<CircleSidebar />}
      center={
        <div className="space-y-6">
          <div className="p-4 bg-neutral-900 border-b border-neutral-800 rounded-xl">
            <h2 className="text-xl font-bold">Explore</h2>
            <p className="text-sm text-gray-400">
              Discover new content and people
            </p>
          </div>

          {/* Explore Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-green-500/50 transition cursor-pointer"
              >
                <div className="font-semibold">Trending Topic #{item}</div>
                <p className="text-sm text-gray-400 mt-1">1.2K posts</p>
              </div>
            ))}
          </div>
        </div>
      }
      right={<CircleRightSidebar />}
    />
  );
};

export default Explore;
