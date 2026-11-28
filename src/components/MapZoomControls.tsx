type MapZoomControlsProps = {
  onZoomIn: () => void;
  onZoomOut: () => void;
  canZoomIn?: boolean;
  canZoomOut?: boolean;
  className?: string;
};

const btnClass =
  "flex h-[4.8cqh] w-[4.8cqh] items-center justify-center rounded-[0.8cqw] border border-slate-200 bg-white text-[2.4cqh] font-bold leading-none text-slate-800 shadow-md disabled:cursor-default disabled:opacity-35";

/** 지도 영역 확대/축소 버튼 (기본: 우하단 absolute) */
export default function MapZoomControls({
  onZoomIn,
  onZoomOut,
  canZoomIn = true,
  canZoomOut = true,
  className = "",
}: MapZoomControlsProps) {
  return (
    <div
      className={[
        "pointer-events-auto z-30 flex flex-col gap-[0.5cqh]",
        className || "absolute bottom-[1.4cqh] right-[1.4cqw]",
      ].join(" ")}
      role="group"
      aria-label="지도 확대 축소"
    >
      <button
        type="button"
        aria-label="확대"
        disabled={!canZoomIn}
        onClick={onZoomIn}
        className={btnClass}
      >
        +
      </button>
      <button
        type="button"
        aria-label="축소"
        disabled={!canZoomOut}
        onClick={onZoomOut}
        className={btnClass}
      >
        −
      </button>
    </div>
  );
}
