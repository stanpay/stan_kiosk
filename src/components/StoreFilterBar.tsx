import { useLanguage } from "../contexts/LanguageContext";
import {
  STORE_AREA_FILTER_CHIP_ORDER,
  STORE_CATEGORY_CHIP_ORDER,
  type CategoryFilterChipId,
  type StoreAreaFilterChipId,
} from "../lib/storeFilters";
import {
  STORE_AREA_LABELS,
  STORE_CATEGORY_LABELS,
  STORE_UI_COPY,
} from "../lib/storeLabels";

type StoreFilterBarProps = {
  areaChips: ReadonlySet<StoreAreaFilterChipId>;
  categoryChips: ReadonlySet<CategoryFilterChipId>;
  onToggleArea: (id: StoreAreaFilterChipId) => void;
  onToggleCategory: (id: CategoryFilterChipId) => void;
};

/** 안내지도 범례: 칠성로(#91D1D3) · 중앙로(#F7D180) · 지하상가(#6A9C6D) */
const AREA_CHIP_COLORS: Partial<
  Record<StoreAreaFilterChipId, { idle: string; active: string }>
> = {
  areaChilsungro: {
    idle: "border-[#6bb8bb] bg-[#e8f6f6] text-[#2a6e71]",
    active: "border-[#6bb8bb] bg-[#91D1D3] text-[#1a4a4c] shadow-sm",
  },
  areaJungangro: {
    idle: "border-[#e0b45a] bg-[#fdf6e6] text-[#8a5f10]",
    active: "border-[#e0b45a] bg-[#F7D180] text-[#5c3d08] shadow-sm",
  },
  areaUndergroundMall: {
    idle: "border-[#508a53] bg-[#e8f1e9] text-[#2f5231]",
    active: "border-[#508a53] bg-[#6A9C6D] text-white shadow-sm",
  },
};

const DEFAULT_CHIP_COLORS = {
  idle: "border-slate-300 bg-white text-slate-800",
  active: "border-slate-900 bg-slate-900 text-white shadow-sm",
};

function ChipButton({
  active,
  label,
  onClick,
  colors = DEFAULT_CHIP_COLORS,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  colors?: { idle: string; active: string };
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={[
        "flex shrink-0 items-center justify-center rounded-full border px-[2.2cqw] py-[0.7cqh] text-[1.45cqh] font-semibold transition-colors",
        active ? colors.active : colors.idle,
      ].join(" ")}
    >
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

function ChipRow<T extends string>({
  ariaLabel,
  order,
  activeChips,
  labelMap,
  onToggle,
  colorMap,
}: {
  ariaLabel: string;
  order: readonly T[];
  activeChips: ReadonlySet<T>;
  labelMap: Record<T, string>;
  onToggle: (id: T) => void;
  colorMap?: Partial<Record<T, { idle: string; active: string }>>;
}) {
  return (
    <div
      className="flex gap-[1cqw] overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      role="toolbar"
      aria-label={ariaLabel}
    >
      {order.map((id) => (
        <ChipButton
          key={id}
          active={activeChips.has(id)}
          label={labelMap[id]}
          onClick={() => onToggle(id)}
          colors={colorMap?.[id]}
        />
      ))}
    </div>
  );
}

export default function StoreFilterBar({
  areaChips,
  categoryChips,
  onToggleArea,
  onToggleCategory,
}: StoreFilterBarProps) {
  const { language } = useLanguage();

  const areaLabels = Object.fromEntries(
    STORE_AREA_FILTER_CHIP_ORDER.map((id) => [
      id,
      STORE_AREA_LABELS[id][language],
    ]),
  ) as Record<StoreAreaFilterChipId, string>;

  const categoryLabels = Object.fromEntries(
    STORE_CATEGORY_CHIP_ORDER.map((id) => [
      id,
      STORE_CATEGORY_LABELS[id][language],
    ]),
  ) as Record<CategoryFilterChipId, string>;

  return (
    <div className="relative z-20 flex shrink-0 flex-col gap-[0.8cqh] border-t border-slate-200 bg-white/95 px-[2cqw] py-[1cqh] backdrop-blur">
      <ChipRow
        ariaLabel={STORE_UI_COPY.areaFilterAria[language]}
        order={STORE_AREA_FILTER_CHIP_ORDER}
        activeChips={areaChips}
        labelMap={areaLabels}
        onToggle={onToggleArea}
        colorMap={AREA_CHIP_COLORS}
      />
      <ChipRow
        ariaLabel={STORE_UI_COPY.categoryFilterAria[language]}
        order={STORE_CATEGORY_CHIP_ORDER}
        activeChips={categoryChips}
        labelMap={categoryLabels}
        onToggle={onToggleCategory}
      />
    </div>
  );
}
