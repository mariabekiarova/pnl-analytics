"use client";

import { useState } from "react";
import type { Category, Cost } from "../../types/finance";
import type { CategoryBudgets } from "../../hooks/useCategoryBudgets";

type CategoriesPanelProps = {
  categories: Category[];
  costs: Cost[];
  selectedCategoryId: string;
  setSelectedCategoryId: (value: string) => void;
  newCategoryInput: string;
  setNewCategoryInput: (value: string) => void;
  addCategory: () => void;
  isSavingCategory: boolean;
  editingCategoryId: string | null;
  editingCategoryName: string;
  setEditingCategoryId: (value: string | null) => void;
  setEditingCategoryName: (value: string) => void;
  saveCategoryRename: () => void;
  deleteCategory: (category: Category) => void;
  budgets: CategoryBudgets;
  onSetBudget: (categoryId: string, amount: number) => void;
  formatCurrency: (v: number) => string;
};

export default function CategoriesPanel({
  categories,
  costs,
  selectedCategoryId,
  setSelectedCategoryId,
  newCategoryInput,
  setNewCategoryInput,
  addCategory,
  isSavingCategory,
  editingCategoryId,
  editingCategoryName,
  setEditingCategoryId,
  setEditingCategoryName,
  saveCategoryRename,
  deleteCategory,
  budgets,
  onSetBudget,
  formatCurrency,
}: CategoriesPanelProps) {
  const [budgetEditId, setBudgetEditId] = useState<string | null>(null);
  const [budgetInput, setBudgetInput] = useState("");

  const startBudgetEdit = (cat: Category) => {
    setBudgetEditId(cat.id);
    setBudgetInput(String(budgets[cat.id] ?? ""));
  };

  const saveBudget = (catId: string) => {
    const val = Number(budgetInput);
    if (!isNaN(val) && val >= 0) {
      onSetBudget(catId, val);
    }
    setBudgetEditId(null);
    setBudgetInput("");
  };

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">Categories</h3>
          <p className="section-text">
            Create and manage expense groups for cleaner reporting and safer scaling.
          </p>
        </div>
      </div>

      <div className="inline-row" style={{ marginBottom: "16px" }}>
        <div>
          <label className="label">New category</label>
          <input
            type="text"
            placeholder="New category (e.g. Software)"
            value={newCategoryInput}
            onChange={(e) => setNewCategoryInput(e.target.value)}
            className="field"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                addCategory();
              }
            }}
          />
        </div>

        <button
          className="btn btn-primary"
          onClick={addCategory}
          disabled={isSavingCategory}
        >
          {isSavingCategory ? "Saving..." : "Add Category"}
        </button>
      </div>

      <div className="chips" style={{ marginBottom: "18px" }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`chip ${selectedCategoryId === cat.id ? "active" : ""}`}
            onClick={() => setSelectedCategoryId(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="library-stack">
        {categories.map((cat) => (
          <div key={cat.id} className="content-card">
            {editingCategoryId === cat.id ? (
              <div className="inline-row">
                <div>
                  <label className="label">Rename category</label>
                  <input
                    className="field"
                    value={editingCategoryName}
                    onChange={(e) => setEditingCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        saveCategoryRename();
                      }
                    }}
                  />
                </div>

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    className="btn btn-primary btn-small"
                    onClick={saveCategoryRename}
                    disabled={isSavingCategory}
                  >
                    Save
                  </button>
                  <button
                    className="btn btn-muted btn-small"
                    onClick={() => {
                      setEditingCategoryId(null);
                      setEditingCategoryName("");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="item-row">
                  <div>
                    <p className="item-title" style={{ fontSize: "18px" }}>
                      {cat.name}
                    </p>
                    <p className="item-meta">
                      Used by {costs.filter((cost) => cost.category_id === cat.id).length} cost record(s)
                      {budgets[cat.id] ? ` · Budget: ${formatCurrency(budgets[cat.id])}` : ""}
                    </p>
                  </div>

                  <div className="mini-actions no-print">
                    <button
                      className="btn btn-primary btn-small"
                      onClick={() => {
                        setEditingCategoryId(cat.id);
                        setEditingCategoryName(cat.name);
                      }}
                    >
                      Rename
                    </button>
                    <button
                      className="btn btn-muted btn-small"
                      onClick={() => startBudgetEdit(cat)}
                    >
                      Set Budget
                    </button>
                    <button
                      className="btn btn-danger btn-small"
                      onClick={() => deleteCategory(cat)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {budgetEditId === cat.id && (
                  <div
                    className="inline-row"
                    style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #e7eaf1" }}
                  >
                    <div>
                      <label className="label">Monthly budget for {cat.name}</label>
                      <input
                        type="number"
                        className="field"
                        placeholder="0"
                        value={budgetInput}
                        onChange={(e) => setBudgetInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveBudget(cat.id);
                          if (e.key === "Escape") setBudgetEditId(null);
                        }}
                        autoFocus
                      />
                    </div>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        className="btn btn-primary btn-small"
                        onClick={() => saveBudget(cat.id)}
                      >
                        Save
                      </button>
                      <button
                        className="btn btn-muted btn-small"
                        onClick={() => setBudgetEditId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
