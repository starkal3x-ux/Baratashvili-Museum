import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  DoorOpen,
  Home,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ExhibitItem, RoomId } from '../data/exhibits';
import type { TouchWalkState } from '../three/salonScene';

interface HoverState {
  id: string | null;
  label: string | null;
  x: number;
  y: number;
}

interface MuseumHUDProps {
  exhibits: ExhibitItem[];
  activeExhibitId: string | null;
  isDrawerOpen: boolean;
  isAudioPlaying: boolean;
  isZoomedIn: boolean;
  isHudCollapsed: boolean;
  currentRoom: RoomId;
  hover: HoverState;
  isLoading: boolean;
  contextLost: boolean;
  onToggleAudio: () => void;
  onToggleZoom: () => void;
  onCenterRoom: () => void;
  onSwitchRoom: () => void;
  onSelectExhibit: (exhibitId: string) => void;
  onCloseDrawer: () => void;
  onToggleHud: () => void;
  onTouchWalk: (dir: keyof TouchWalkState, active: boolean) => void;
  onBackToPortal?: () => void;
}

export function MuseumHUD({
  exhibits,
  activeExhibitId,
  isDrawerOpen,
  isAudioPlaying,
  isZoomedIn,
  isHudCollapsed,
  currentRoom,
  hover,
  isLoading,
  contextLost,
  onToggleAudio,
  onToggleZoom,
  onCenterRoom,
  onSwitchRoom,
  onSelectExhibit,
  onCloseDrawer,
  onToggleHud,
  onTouchWalk,
  onBackToPortal,
}: MuseumHUDProps) {
  const roomExhibits = exhibits.filter((e) => e.room === currentRoom);
  const activeIdxInRoom = roomExhibits.findIndex((e) => e.id === activeExhibitId);
  const activeExhibit = activeExhibitId ? exhibits.find((e) => e.id === activeExhibitId) || null : null;
  const totalCount = String(roomExhibits.length).padStart(2, '0');

  const selectRelative = (delta: number) => {
    if (roomExhibits.length === 0) return;
    const base = activeIdxInRoom === -1 ? (delta > 0 ? -1 : 0) : activeIdxInRoom;
    const nextIdx = (base + delta + roomExhibits.length) % roomExhibits.length;
    onSelectExhibit(roomExhibits[nextIdx].id);
  };

  return (
    <>
      {isLoading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#041711] text-stone-100 transition-opacity duration-500">
          <div className="w-10 h-10 border-2 border-amber-300/25 border-t-amber-300 rounded-full animate-spin mb-5" />
          <h1 className="font-editorial text-3xl sm:text-4xl tracking-wide text-amber-100">
            Tbilisi Historic Salon
          </h1>
          <p className="text-xs tracking-[0.22em] uppercase text-emerald-200/70 mt-2">
            Preparing Vitrines, Merani Hologram &amp; Parquet Hall
          </p>
        </div>
      )}

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#041711]/95 p-6 text-center">
          <div className="museum-surface-dark max-w-md rounded-2xl p-6">
            <h2 className="font-editorial text-2xl text-amber-100">3D View Paused</h2>
            <p className="mt-2 text-sm text-emerald-100/80 leading-relaxed">
              The graphics context was interrupted by your browser. Reload the page to restore the 3D salon walkthrough.
            </p>
          </div>
        </div>
      )}

      {/* Top-Left: Back to Portal, Audio Toggle & Minimal Museum Wordmark */}
      <div className="fixed top-4 left-4 sm:top-5 sm:left-5 z-30 flex items-center gap-2.5">
        {onBackToPortal && (
          <button
            type="button"
            onClick={onBackToPortal}
            title="დაბრუნება პორტალზე (სახლ-მუზეუმები)"
            className="h-11 px-3.5 rounded-xl museum-surface-dark hover:bg-[#0e4231] text-amber-100 text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <ArrowLeft className="w-4 h-4 text-amber-300 shrink-0" />
            <span>სახლ-მუზეუმები</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleAudio}
          title={isAudioPlaying ? 'Mute Ambient Salon Piano' : 'Play Ambient Salon Piano'}
          aria-label={isAudioPlaying ? 'Mute Ambient Salon Piano' : 'Play Ambient Salon Piano'}
          className="w-11 h-11 rounded-full museum-surface-dark hover:bg-[#0d3b2c] text-stone-100 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          {isAudioPlaying ? (
            <Volume2 className="w-5 h-5 text-amber-300" />
          ) : (
            <VolumeX className="w-5 h-5 text-stone-200" />
          )}
        </button>

        <div className="hidden lg:flex items-center gap-3 px-4 py-2 rounded-xl museum-surface-dark text-xs text-emerald-100/90">
          <span className="font-editorial text-base font-semibold tracking-wide text-amber-100 whitespace-nowrap">
            Nikoloz Baratashvili Museum
          </span>
          <span className="text-amber-200/40" aria-hidden="true">
            ·
          </span>
          <span className="text-emerald-100/80 whitespace-nowrap">
            {currentRoom === 'main-salon' ? 'Hall I · Literary & Music Salon' : 'Hall II · Merani Hologram Wing'}
          </span>
        </div>
      </div>

      {/* Top-Right: See Other Room, Optical Zoom, Center View */}
      <div className="fixed top-4 right-4 sm:top-5 sm:right-5 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={onSwitchRoom}
          className="h-11 px-4 rounded-xl museum-surface-dark hover:bg-[#0e4231] text-amber-100 text-xs font-medium tracking-wide transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <DoorOpen className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{currentRoom === 'main-salon' ? 'See Other Room' : 'Back to Main Salon'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleZoom}
          title={isZoomedIn ? 'Zoom Out' : 'Zoom In'}
          aria-label={isZoomedIn ? 'Zoom Out' : 'Zoom In'}
          className="w-11 h-11 rounded-xl museum-surface-dark hover:bg-[#0e4231] text-stone-100 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          {isZoomedIn ? (
            <ZoomOut className="w-4 h-4 text-amber-300" />
          ) : (
            <ZoomIn className="w-4 h-4 text-stone-100" />
          )}
        </button>

        <button
          type="button"
          onClick={onCenterRoom}
          title="Reset Camera to Room Center"
          className="h-11 px-3.5 rounded-xl museum-surface-dark hover:bg-[#0e4231] text-xs font-medium text-stone-100 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <Home className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="hidden sm:inline">Center View</span>
        </button>
      </div>

      {/* Hover Inspection Reticle */}
      {hover.id && hover.label && (
        <div
          className="pointer-events-none fixed z-20 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${hover.x}px`, top: `${hover.y}px` }}
        >
          <div className="w-9 h-9 rounded-full border border-amber-300/90 bg-amber-300/10 flex items-center justify-center mx-auto">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-200" />
          </div>
          <div className="mt-2 whitespace-nowrap px-3 py-1 rounded-lg museum-surface-dark text-amber-100 text-xs font-medium tracking-wide">
            {hover.label}
          </div>
        </div>
      )}

      {/* Curatorial Museum Plaque Drawer */}
      <aside
        aria-hidden={!isDrawerOpen}
        className={`fixed top-20 right-4 bottom-24 sm:right-5 z-30 w-[calc(100vw-2rem)] sm:w-[392px] museum-plaque-paper text-stone-900 rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-[transform,opacity] duration-300 ease-out ${
          isDrawerOpen && activeExhibit
            ? 'translate-x-0 opacity-100 pointer-events-auto'
            : 'translate-x-[115%] opacity-0 pointer-events-none'
        }`}
      >
        {activeExhibit && (
          <>
            <div className="overflow-y-auto pr-1 no-scrollbar">
              <div className="flex items-center justify-between gap-3 text-xs text-stone-500">
                <span className="uppercase tracking-[0.16em] font-semibold text-emerald-900">
                  {activeExhibit.category}
                </span>
                <span className="tabular-nums font-medium text-stone-500">
                  {activeExhibit.indexLabel} / {totalCount}
                </span>
              </div>

              <h2 className="mt-2 font-editorial text-3xl font-bold text-stone-900 leading-[1.12] [text-wrap:balance]">
                {activeExhibit.title}
              </h2>

              <dl className="mt-4 border-t border-b border-stone-900/12 divide-y divide-stone-900/10 text-xs">
                <div className="py-2 flex items-baseline justify-between gap-4">
                  <dt className="text-stone-500 uppercase tracking-wider shrink-0">Origin</dt>
                  <dd className="text-stone-800 font-medium text-right">{activeExhibit.artist}</dd>
                </div>
                <div className="py-2 flex items-baseline justify-between gap-4">
                  <dt className="text-stone-500 uppercase tracking-wider shrink-0">Period</dt>
                  <dd className="text-stone-800 font-medium tabular-nums text-right">{activeExhibit.year}</dd>
                </div>
                <div className="py-2 flex items-baseline justify-between gap-4">
                  <dt className="text-stone-500 uppercase tracking-wider shrink-0">Medium</dt>
                  <dd className="text-stone-800 font-medium text-right">{activeExhibit.medium}</dd>
                </div>
              </dl>

              <div className="mt-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500 mb-2">
                  Curatorial Note
                </h3>
                <p className="text-sm leading-relaxed text-stone-700">{activeExhibit.description}</p>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-stone-900/12 flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectRelative(-1)}
                className="w-11 h-11 rounded-xl bg-stone-900/6 hover:bg-stone-900/12 text-stone-800 flex items-center justify-center transition-colors"
                title="Previous Exhibit"
                aria-label="Previous Exhibit"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onCloseDrawer}
                className="flex-1 h-11 px-4 rounded-xl bg-[#0b3d2e] hover:bg-[#082d22] text-amber-50 text-xs font-semibold tracking-wider uppercase transition-colors flex items-center justify-center gap-1.5"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close Plaque</span>
              </button>

              <button
                type="button"
                onClick={() => selectRelative(1)}
                className="w-11 h-11 rounded-xl bg-stone-900/6 hover:bg-stone-900/12 text-stone-800 flex items-center justify-center transition-colors"
                title="Next Exhibit"
                aria-label="Next Exhibit"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </aside>

      {/* Mobile Touch Walk D-Pad */}
      {!isHudCollapsed && (
        <div className="fixed bottom-24 left-4 z-20 sm:hidden flex flex-col items-center gap-1">
          <button
            type="button"
            aria-label="Walk Forward"
            onTouchStart={(e) => {
              e.preventDefault();
              onTouchWalk('forward', true);
            }}
            onTouchEnd={() => onTouchWalk('forward', false)}
            onMouseDown={() => onTouchWalk('forward', true)}
            onMouseUp={() => onTouchWalk('forward', false)}
            onMouseLeave={() => onTouchWalk('forward', false)}
            className="w-11 h-11 rounded-full museum-surface-dark text-amber-100 flex items-center justify-center"
          >
            ▲
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Walk Left"
              onTouchStart={(e) => {
                e.preventDefault();
                onTouchWalk('left', true);
              }}
              onTouchEnd={() => onTouchWalk('left', false)}
              onMouseDown={() => onTouchWalk('left', true)}
              onMouseUp={() => onTouchWalk('left', false)}
              onMouseLeave={() => onTouchWalk('left', false)}
              className="w-11 h-11 rounded-full museum-surface-dark text-amber-100 flex items-center justify-center"
            >
              ◀
            </button>
            <button
              type="button"
              aria-label="Walk Backward"
              onTouchStart={(e) => {
                e.preventDefault();
                onTouchWalk('backward', true);
              }}
              onTouchEnd={() => onTouchWalk('backward', false)}
              onMouseDown={() => onTouchWalk('backward', true)}
              onMouseUp={() => onTouchWalk('backward', false)}
              onMouseLeave={() => onTouchWalk('backward', false)}
              className="w-11 h-11 rounded-full museum-surface-dark text-amber-100 flex items-center justify-center"
            >
              ▼
            </button>
            <button
              type="button"
              aria-label="Walk Right"
              onTouchStart={(e) => {
                e.preventDefault();
                onTouchWalk('right', true);
              }}
              onTouchEnd={() => onTouchWalk('right', false)}
              onMouseDown={() => onTouchWalk('right', true)}
              onMouseUp={() => onTouchWalk('right', false)}
              onMouseLeave={() => onTouchWalk('right', false)}
              className="w-11 h-11 rounded-full museum-surface-dark text-amber-100 flex items-center justify-center"
            >
              ▶
            </button>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Guided Tour Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100vw-1.5rem)] max-w-5xl flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={onToggleHud}
          className="pointer-events-auto mb-1.5 px-3.5 py-1 rounded-t-lg museum-surface-dark text-[11px] font-medium text-amber-100/90 hover:text-amber-100 flex items-center gap-1.5 transition-colors"
        >
          {isHudCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-amber-300" />
              <span>Show Tour Dock</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        <nav
          aria-label="Salon Guided Tour"
          className={`pointer-events-auto w-full museum-surface-dark rounded-2xl px-2.5 py-2 transition-[transform,opacity] duration-300 ${
            isHudCollapsed ? 'translate-y-24 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => selectRelative(-1)}
              className="h-10 px-3 rounded-xl bg-white/8 hover:bg-white/15 text-stone-100 text-xs font-medium flex items-center gap-1 shrink-0 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden md:inline">Prev</span>
            </button>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-1">
              {roomExhibits.map((ex) => {
                const isActive = ex.id === activeExhibitId;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => onSelectExhibit(ex.id)}
                    className={`h-9 px-3 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-amber-300 text-emerald-950 font-semibold'
                        : 'text-emerald-100/80 hover:text-white hover:bg-white/10 font-medium'
                    }`}
                  >
                    {ex.shortTitle}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] text-emerald-200/70 pr-1">
                <Compass className="w-3.5 h-3.5 text-amber-300/80" />
                WASD · Drag · Click
              </span>
              <button
                type="button"
                onClick={() => selectRelative(1)}
                className="h-10 px-3.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-emerald-950 text-xs font-semibold flex items-center gap-1 shrink-0 transition-colors"
              >
                <span className="hidden md:inline">Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
