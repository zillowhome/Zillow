import CollectionPage from "./CollectionPage";

export default function RentPage() {
  return (
    <CollectionPage
      status="for_rent"
      title="Homes for rent"
      subtitle="Apartments, condos, and houses available to rent now."
      emptyCta={{ to: "/search", label: "Search all homes" }}
    />
  );
}
