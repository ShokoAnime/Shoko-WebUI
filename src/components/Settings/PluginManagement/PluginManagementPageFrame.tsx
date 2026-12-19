import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
};

const PluginManagementPageFrame = ({ children }: Props) => (
  <div className="flex w-full justify-center">
    <div className="flex size-full max-w-7xl p-6">
      <div className="flex grow flex-col gap-y-6 overflow-y-auto rounded-lg border border-panel-border bg-panel-background-transparent p-6">
        {children}
      </div>
    </div>
    <div className="login-image-default fixed top-0 left-0 -z-10 size-full opacity-20" />
  </div>
);

export default PluginManagementPageFrame;
