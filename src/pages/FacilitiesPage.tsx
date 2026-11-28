import FacilityMapView from "../components/FacilityMapView";

export default function FacilitiesPage({
  active = true,
}: {
  active?: boolean;
}) {
  return <FacilityMapView active={active} />;
}
