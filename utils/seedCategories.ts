import { supabase } from "../app/supabase";

const DEFAULT_CATEGORIES = [
  "Fixed Costs",
  "Variable Costs",
  "Payroll & Benefits",
  "Marketing & Advertising",
  "Operations",
  "Software & Technology",
  "General & Administrative",
  "Direct Costs",
  "Capital Expenditure",
  "Non-Operating Expenses",
];

export async function seedDefaultCategories(
  existingCategoryNames: string[]
): Promise<void> {
  const existingLower = new Set(
    existingCategoryNames.map((n) => n.toLowerCase())
  );

  const toInsert = DEFAULT_CATEGORIES.filter(
    (name) => !existingLower.has(name.toLowerCase())
  ).map((name) => ({ name }));

  if (toInsert.length === 0) return;

  const { error } = await supabase.from("categories").insert(toInsert);

  if (error) {
    console.error(
        "Error seeding default categories:",
        JSON.stringify({
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        })
    );
  }
}
