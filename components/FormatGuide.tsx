import { DataTable } from "./DataTable";

export function FormatGuide() {
  return (
    <DataTable
      title="Which format to pick"
      columns={["Format", "Good for", "Transparency", "Opens in"]}
      rows={[
        ["WebP", "Websites and most photos", "Yes", "Every current browser"],
        ["JPEG", "Email, print and older apps", "No, turns white", "Everywhere"],
        ["PNG", "Logos, icons and screenshots", "Yes", "Everywhere"],
        ["AVIF", "The smallest photos for the web", "Yes", "Current browsers, few older apps"],
      ]}
    />
  );
}
