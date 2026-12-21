import CollectionPage from "./CollectionPage";

export default function BuyPage() {
  return (
    <CollectionPage
      status="for_sale"
      title="Homes for sale"
      subtitle="Browse every home listed for sale on Zillow."
      emptyCta={{ to: "/search", label: "Search all homes" }}
    />
  );
}
