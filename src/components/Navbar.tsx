import React, { useCallback } from 'react';
import { Compass, BarChart3, Network, Info, Volume2, VolumeX } from 'lucide-react';
import { Button, TabBar, Switch } from 'glisse';

export type ActiveDomain = 'pathfinding' | 'sorting' | 'graphs';

const ICON_INFO = <Info className="w-3.5 h-3.5" />;
const NAVBAR_TAB_STYLE = { '--lg-tab-width': '116px', '--lg-tab-height': '48px' } as React.CSSProperties;
const NAVBAR_TAB_ITEMS = [
  {
    value: 'pathfinding',
    label: 'Pathfinder',
    icon: <Compass className="w-4 h-4" />
  },
  {
    value: 'sorting',
    label: 'Sorting Lab',
    icon: <BarChart3 className="w-4 h-4" />
  },
  {
    value: 'graphs',
    label: 'Trees & Graphs',
    icon: <Network className="w-4 h-4" />
  }
];

interface NavbarProps {
  activeDomain: ActiveDomain;
  onSelectDomain: (domain: ActiveDomain) => void;
  onToggleInfo: () => void;
  isInfoOpen: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
}

export const Navbar: React.FC<NavbarProps> = React.memo(({
  activeDomain,
  onSelectDomain,
  onToggleInfo,
  isInfoOpen,
  soundEnabled = true,
  onToggleSound
}) => {
  const handleTabChange = useCallback((val: string) => {
    if (val) onSelectDomain(val as ActiveDomain);
  }, [onSelectDomain]);

  return (
    <header className="lg-glass rounded-2xl min-h-[68px] lg:h-[68px] w-full flex-shrink-0 flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-3 gap-y-2 px-4 sm:px-5 py-2 lg:py-0 z-40 relative">
      {/* Left: Product Title */}
      <div className="order-1 flex items-center gap-2.5 sm:gap-3 min-w-0">
        <span className="font-bold text-base sm:text-lg tracking-tight text-white whitespace-nowrap">
          Algo Visualizer
        </span>
        <span className="hidden sm:inline text-slate-300 text-xs font-mono">/</span>
        <span className="hidden sm:inline text-xs font-mono font-medium text-slate-300 whitespace-nowrap">
          {activeDomain === 'pathfinding' ? 'Pathfinder' : activeDomain === 'sorting' ? 'Sorting Lab' : 'Trees & Graphs'}
        </span>
      </div>

      {/* Right: Sound Switch & Quick Guide */}
      <div className="order-2 lg:order-3 flex items-center gap-2.5 sm:gap-4 flex-shrink-0">
        {onToggleSound && (
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-sky-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-300" />
            )}
            <Switch
              checked={soundEnabled}
              onCheckedChange={onToggleSound}
              aria-label="Toggle Sound Effects"
            />
          </div>
        )}

        <Button
          variant={isInfoOpen ? "filled" : "glass"}
          onClick={onToggleInfo}
          icon={ICON_INFO}
          className="btn-compact-sm ios-glass-control ios-button"
        >
          Guide
        </Button>
      </div>

      {/* Center: Domain Navigation with Glisse Liquid Glass TabBar */}
      <div className="order-3 lg:order-2 w-full lg:w-auto flex items-center justify-center">
        <TabBar
          className="navbar-tabbar ios-glass-control"
          style={NAVBAR_TAB_STYLE}
          items={NAVBAR_TAB_ITEMS}
          value={activeDomain}
          onValueChange={handleTabChange}
        />
      </div>
    </header>
  );
});
