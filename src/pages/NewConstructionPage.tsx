import CollectionPage from "./CollectionPage";

export default function NewConstructionPage() {
  return (
    <CollectionPage
      status="all"
      onlyNew
      title="New construction"
      subtitle="Brand-new homes built in 2017 or later."
      emptyCta={{ to: "/search", label: "Search all homes" }}
    />
  );
}
