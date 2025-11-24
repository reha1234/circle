import React from "react";
import CircleLayout from "../components/CircleLayout";
import CircleSidebar from "../components/CircleSidebar";
import CircleRightSidebar from "../components/CircleRightSidebar";

const Settings: React.FC = () => {
  return (
    <CircleLayout
      left={<CircleSidebar />}
      center={
        <div className="space-y-6">
          <div className="p-4 bg-neutral-900 border-b border-neutral-800 rounded-xl">
            <h2 className="text-xl font-bold">Settings</h2>
            <p className="text-sm text-gray-400">
              Manage your account preferences
            </p>
          </div>

          {/* Settings Content */}
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
            <div className="space-y-4">
              <div className="p-3 hover:bg-neutral-800 rounded-lg cursor-pointer">
                <div className="font-semibold">Account Settings</div>
                <p className="text-sm text-gray-400">
                  Update your profile information
                </p>
              </div>
              <div className="p-3 hover:bg-neutral-800 rounded-lg cursor-pointer">
                <div className="font-semibold">Privacy & Security</div>
                <p className="text-sm text-gray-400">
                  Manage your privacy settings
                </p>
              </div>
              <div className="p-3 hover:bg-neutral-800 rounded-lg cursor-pointer">
                <div className="font-semibold">Notifications</div>
                <p className="text-sm text-gray-400">
                  Control your notification preferences
                </p>
              </div>
            </div>
          </div>
        </div>
      }
      right={<CircleRightSidebar />}
    />
  );
};

export default Settings;
