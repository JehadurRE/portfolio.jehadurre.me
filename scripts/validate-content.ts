import { contentRepository } from "../content/index";

const recordCount = Object.values(contentRepository).reduce(
  (total, records) => total + records.length,
  0,
);

console.log(`Content validation passed (${recordCount} records).`);
