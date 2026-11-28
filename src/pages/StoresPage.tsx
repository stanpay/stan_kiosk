import StoreMapView from "../components/StoreMapView";

export default function StoresPage({ active = true }: { active?: boolean }) {
  return <StoreMapView active={active} />;
}
