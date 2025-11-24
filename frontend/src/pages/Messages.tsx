import React from "react";
import CircleLayout from "../components/CircleLayout";
import CircleSidebar from "../components/CircleSidebar";
import CircleRightSidebar from "../components/CircleRightSidebar";

const Messages: React.FC = () => {
  return (
    <CircleLayout
      left={<CircleSidebar />}
      center={
        <div className="space-y-6">
          <div className="p-4 bg-neutral-900 border-b border-neutral-800 rounded-xl">
            <h2 className="text-xl font-bold">Messages</h2>
            <p className="text-sm text-gray-400">Chat with your circles</p>
          </div>

          {/* Messages Content */}
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
            <div className="space-y-4">
              {[1, 2, 3].map((msg) => (
                <div
                  key={msg}
                  className="flex items-center space-x-3 p-3 hover:bg-neutral-800 rounded-lg cursor-pointer"
                >
                  <div className="w-12 h-12 bg-green-500 rounded-full"></div>
                  <div className="flex-1">
                    <div className="font-semibold">Friend {msg}</div>
                    <p className="text-sm text-gray-400">
                      Last message preview...
                    </p>
                  </div>
                  <div className="text-xs text-gray-500">2h ago</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
      right={<CircleRightSidebar />}
    />
  );
};

export default Messages;
