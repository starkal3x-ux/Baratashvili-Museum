import { useCallback, useEffect, useRef, useState } from 'react';
import { SalonAudioEngine } from './audio/salonAudio';
import { MuseumHUD } from './components/MuseumHUD';
import { PortalIntegrationPreview } from './components/PortalIntegrationPreview';
import { EXHIBITS, type RoomId } from './data/exhibits';
import { TbilisiSalonController, type TouchWalkState } from './three/salonScene';

type ViewMode = 'portal' | 'museum';

function getInitialRouteParams(): {
  initialView: ViewMode;
  initialRoom: RoomId;
  isEmbedded: boolean;
} {
  if (typeof window === 'undefined') {
    return { initialView: 'portal', initialRoom: 'main-salon', isEmbedded: false };
  }
  const params = new URLSearchParams(window.location.search);
  const viewParam = params.get('view');
  const embedParam = params.get('embed') === '1' || params.get('embed') === 'true';
  const roomParam = params.get('room') === 'adjoining-room' ? 'adjoining-room' : 'main-salon';
  const initialView: ViewMode = viewParam === 'museum' || embedParam ? 'museum' : 'portal';
  return { initialView, initialRoom: roomParam, isEmbedded: embedParam };
}

export default function App() {
  const initialRoute = getInitialRouteParams();
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const salonRef = useRef<TbilisiSalonController | null>(null);
  const audioRef = useRef<SalonAudioEngine | null>(null);
  const requestedStartRoomRef = useRef<RoomId>(initialRoute.initialRoom);

  const [viewMode, setViewMode] = useState<ViewMode>(initialRoute.initialView);
  const [isEmbedded] = useState<boolean>(initialRoute.isEmbedded);
  const [isLoading, setIsLoading] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [activeExhibitId, setActiveExhibitId] = useState<string | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isZoomedIn, setIsZoomedIn] = useState(false);
  const [isHudCollapsed, setIsHudCollapsed] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<RoomId>(initialRoute.initialRoom);
  const [hover, setHover] = useState<{
    id: string | null;
    label: string | null;
    x: number;
    y: number;
  }>({ id: null, label: null, x: 0, y: 0 });

  useEffect(() => {
    if (viewMode !== 'museum') return;
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    setIsLoading(true);
    setContextLost(false);
    setActiveExhibitId(null);
    setIsDrawerOpen(false);
    setIsAudioPlaying(false);
    setIsZoomedIn(false);
    setHover({ id: null, label: null, x: 0, y: 0 });

    const audio = new SalonAudioEngine();
    audioRef.current = audio;

    const startRoom = requestedStartRoomRef.current;
    setCurrentRoom(startRoom);

    const controller = new TbilisiSalonController(mountEl, {
      onHoverExhibit: (id, label, x, y) => {
        setHover((prev) => {
          if (prev.id === id && prev.x === x && prev.y === y) return prev;
          return { id, label, x, y };
        });
      },
      onSelectExhibit: (exhibitId) => {
        setActiveExhibitId(exhibitId);
        setIsDrawerOpen(true);
      },
      onRoomChanged: (room) => {
        setCurrentRoom(room);
      },
      onDoorOpened: () => {
        audioRef.current?.playDoorLatch();
      },
      onContextLost: (lost) => {
        setContextLost(lost);
      },
      onReady: () => {
        if (startRoom === 'adjoining-room') {
          controller.enterAdjoiningRoom();
        }
        window.setTimeout(() => setIsLoading(false), 260);
      },
    });

    salonRef.current = controller;

    const handleGlobalKeys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDrawerOpen(false);
      } else if (e.key.toLowerCase() === 'h') {
        setIsHudCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeys);

    return () => {
      window.removeEventListener('keydown', handleGlobalKeys);
      controller.dispose();
      audio.dispose();
      salonRef.current = null;
      audioRef.current = null;
    };
  }, [viewMode]);

  const handleLaunchVirtualMuseum = useCallback((startRoom: RoomId) => {
    requestedStartRoomRef.current = startRoom;
    setViewMode('museum');
  }, []);

  const handleBackToPortal = useCallback(() => {
    setViewMode('portal');
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (!audioRef.current) return;
    const nextPlaying = audioRef.current.toggle();
    setIsAudioPlaying(nextPlaying);
  }, []);

  const handleToggleZoom = useCallback(() => {
    if (!salonRef.current) return;
    const zoomed = salonRef.current.toggleZoom();
    setIsZoomedIn(zoomed);
  }, []);

  const handleCenterRoom = useCallback(() => {
    setActiveExhibitId(null);
    setIsDrawerOpen(false);
    salonRef.current?.centerActiveRoom();
  }, []);

  const handleSwitchRoom = useCallback(() => {
    setIsDrawerOpen(false);
    setActiveExhibitId(null);
    if (currentRoom === 'main-salon') {
      salonRef.current?.enterAdjoiningRoom();
    } else {
      salonRef.current?.returnToMainSalon();
    }
  }, [currentRoom]);

  const handleSelectExhibit = useCallback((exhibitId: string) => {
    setActiveExhibitId(exhibitId);
    setIsDrawerOpen(true);
    salonRef.current?.focusExhibit(exhibitId);
  }, []);

  const handleTouchWalk = useCallback((dir: keyof TouchWalkState, active: boolean) => {
    if (!salonRef.current) return;
    salonRef.current.touchMove[dir] = active;
  }, []);

  if (viewMode === 'portal') {
    return <PortalIntegrationPreview onLaunchVirtualMuseum={handleLaunchVirtualMuseum} />;
  }

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#041711] text-stone-100">
      <div ref={canvasMountRef} className="fixed inset-0 w-full h-full" />

      <MuseumHUD
        exhibits={EXHIBITS}
        activeExhibitId={activeExhibitId}
        isDrawerOpen={isDrawerOpen}
        isAudioPlaying={isAudioPlaying}
        isZoomedIn={isZoomedIn}
        isHudCollapsed={isHudCollapsed}
        currentRoom={currentRoom}
        hover={hover}
        isLoading={isLoading}
        contextLost={contextLost}
        onToggleAudio={handleToggleAudio}
        onToggleZoom={handleToggleZoom}
        onCenterRoom={handleCenterRoom}
        onSwitchRoom={handleSwitchRoom}
        onSelectExhibit={handleSelectExhibit}
        onCloseDrawer={() => setIsDrawerOpen(false)}
        onToggleHud={() => setIsHudCollapsed((prev) => !prev)}
        onTouchWalk={handleTouchWalk}
        onBackToPortal={isEmbedded ? undefined : handleBackToPortal}
      />
    </main>
  );
}
