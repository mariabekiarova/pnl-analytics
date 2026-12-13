"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../app/supabase";
import type { Category, Cost, Revenue } from "../types/finance";
import {
  buildPeriod,
  getPeriodLabel,
  isValidPeriod,
} from "../utils/period";
import { seedDefaultCategories } from "../utils/seedCategories";

export type BulkCostInput = {
  name: string;
  amount: number;
  categoryId: string;
  isFixed: boolean;
  period: string;
  month: string;
  year: number;
};

type ToastType = "success" | "error" | "info" | "achievement";

type Toast = {
  id: number;
  message: string;
  type: ToastType;
};

type UseDashboardDataArgs = {
  selectedPeriod: string;
  selectedMonth: string;
  selectedYear: number;
};

export type UseDashboardDataReturn = {
  // Raw data
  costs: Cost[];
  revenues: Revenue[];
  categories: Category[];

  // Loading / saving states
  isLoadingInitial: boolean;
  isSavingRevenue: boolean;
  isSavingCost: boolean;
  isSavingCategory: boolean;

  // Toasts
  toasts: Toast[];
  pushToast: (message: string, type?: string) => void;

  // Revenue form
  revenueInput: string;
  setRevenueInput: (v: string) => void;
  revenueIncludesVat: boolean;
  setRevenueIncludesVat: (v: boolean) => void;
  saveRevenue: (duplicateRevenuePeriods: string[]) => Promise<void>;

  // Category form
  newCategoryInput: string;
  setNewCategoryInput: (v: string) => void;
  editingCategoryId: string | null;
  setEditingCategoryId: (v: string | null) => void;
  editingCategoryName: string;
  setEditingCategoryName: (v: string) => void;
  addCategory: () => Promise<void>;
  saveCategoryRename: () => Promise<void>;
  deleteCategory: (category: Category) => Promise<void>;

  // Cost form state
  name: string;
  setName: (v: string) => void;
  amount: string;
  setAmount: (v: string) => void;
  includesVat: boolean;
  setIncludesVat: (v: boolean) => void;
  selectedCategoryId: string;
  setSelectedCategoryId: (v: string) => void;
  month: string;
  setMonth: (v: string) => void;
  year: number;
  setYear: (v: number) => void;
  isFixed: boolean;
  setIsFixed: (v: boolean) => void;
  fixedStartPeriod: string;
  setFixedStartPeriod: (v: string) => void;
  fixedEndPeriod: string;
  setFixedEndPeriod: (v: string) => void;
  editingCostId: number | null;
  isDirty: boolean;

  // Cost actions
  addCost: () => Promise<void>;
  addCostBulk: (rows: BulkCostInput[]) => Promise<void>;
  startEditingCost: (cost: Cost) => void;
  duplicateCost: (cost: Cost) => Promise<void>;
  cancelEditing: () => void;
  confirmDeleteCost: (deleteTarget: Cost) => Promise<void>;
  refetchAll: () => Promise<void>;

  // Expose setter so page can reset category after deletion
  setCosts: React.Dispatch<React.SetStateAction<Cost[]>>;
};

export function useDashboardData({
  selectedPeriod,
  selectedMonth,
  selectedYear,
}: UseDashboardDataArgs): UseDashboardDataReturn {
  // ── Raw data state ──────────────────────────────────────────────
  const [costs, setCosts] = useState<Cost[]>([]);
  const [revenues, setRevenues] = useState<Revenue[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // ── Loading / saving ────────────────────────────────────────────
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isSavingRevenue, setIsSavingRevenue] = useState(false);
  const [isSavingCost, setIsSavingCost] = useState(false);
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  // ── Toasts ──────────────────────────────────────────────────────
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pushToast = (message: string, typeStr: string = "info") => {
    const type = (["success", "error", "info", "achievement"].includes(typeStr)
      ? typeStr
      : "info") as ToastType;
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, type }]);
    const duration = type === "achievement" ? 6000 : 3200;
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, duration);
  };

  // ── Revenue form ────────────────────────────────────────────────
  const [revenueInput, setRevenueInput] = useState("");
  const [revenueIncludesVat, setRevenueIncludesVat] = useState(false);

  // ── Category form ───────────────────────────────────────────────
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null
  );
  const [editingCategoryName, setEditingCategoryName] = useState("");

  // ── Cost form ───────────────────────────────────────────────────
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [includesVat, setIncludesVat] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [month, setMonth] = useState("January");
  const [year, setYear] = useState(selectedYear);
  const [isFixed, setIsFixed] = useState(false);
  const [fixedStartPeriod, setFixedStartPeriod] = useState(
    buildPeriod(selectedYear, "January")
  );
  const [fixedEndPeriod, setFixedEndPeriod] = useState("");
  const [editingCostId, setEditingCostId] = useState<number | null>(null);

  // ── Derived ─────────────────────────────────────────────────────
  const isDirty = useMemo(() => {
    return (
      name.trim() !== "" ||
      amount.trim() !== "" ||
      isFixed ||
      month !== selectedMonth ||
      year !== selectedYear ||
      fixedStartPeriod !== buildPeriod(selectedYear, "January") ||
      fixedEndPeriod !== "" ||
      editingCostId !== null
    );
  }, [
    name,
    amount,
    isFixed,
    month,
    year,
    selectedMonth,
    selectedYear,
    fixedStartPeriod,
    fixedEndPeriod,
    editingCostId,
  ]);

  // ── Fetch helpers ───────────────────────────────────────────────
  const fetchCategories = async (): Promise<Category[]> => {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true });

    if (error) {
      console.error("Error loading categories:", error);
      pushToast("Failed to load categories.", "error");
      return [];
    }

    const normalized: Category[] = (data || []).map((item) => ({
      id: String(item.id),
      name: String(item.name),
      created_at: item.created_at ? String(item.created_at) : null,
      user_id: item.user_id ? String(item.user_id) : null,
    }));

    setCategories(normalized);
    return normalized;
  };

  const fetchCosts = async () => {
    const { data, error } = await supabase
      .from("costs")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Error loading costs:", error);
      pushToast("Failed to load costs.", "error");
      return;
    }

    const normalized: Cost[] = (data || []).map((item) => ({
      id: Number(item.id),
      name: String(item.name),
      amount: Number(item.amount),
      category: item.category ? String(item.category) : null,
      category_id: item.category_id ? String(item.category_id) : null,
      month: String(item.month),
      year: Number(item.year),
      period: String(item.period),
      is_fixed: Boolean(item.is_fixed),
      start_period: item.start_period ? String(item.start_period) : null,
      end_period: item.end_period ? String(item.end_period) : null,
      is_active:
        item.is_active === null || item.is_active === undefined
          ? true
          : Boolean(item.is_active),
      includes_vat: Boolean(item.includes_vat),
      created_at: item.created_at ? String(item.created_at) : null,
      updated_at: item.updated_at ? String(item.updated_at) : null,
      user_id: item.user_id ? String(item.user_id) : null,
    }));

    setCosts(normalized);
  };

  const fetchRevenues = async () => {
    const { data, error } = await supabase
      .from("revenues")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Error loading revenues:", error);
      pushToast("Failed to load revenues.", "error");
      return;
    }

    const normalized: Revenue[] = (data || []).map((item) => ({
      id: Number(item.id),
      month: String(item.month),
      amount: Number(item.amount),
      period: String(item.period),
      created_at: item.created_at ? String(item.created_at) : null,
      updated_at: item.updated_at ? String(item.updated_at) : null,
      user_id: item.user_id ? String(item.user_id) : null,
    }));

    setRevenues(normalized);
  };

  // ── Initial load ────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setIsLoadingInitial(true);
      const [fetched] = await Promise.all([
        fetchCategories(),
        fetchCosts(),
        fetchRevenues(),
      ]);
      if (fetched.length === 0) {
        await seedDefaultCategories([]);
        await fetchCategories();
      }
      setIsLoadingInitial(false);
    };

    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Sync revenue input when period changes ──────────────────────
  useEffect(() => {
    const existingRevenue = revenues.find((r) => r.period === selectedPeriod);
    setRevenueInput(existingRevenue ? String(existingRevenue.amount) : "");
  }, [selectedPeriod, revenues]);

  // ── Sync cost form month/year when period selection changes ─────
  useEffect(() => {
    setMonth(selectedMonth);
    setYear(selectedYear);
    setFixedStartPeriod(buildPeriod(selectedYear, "January"));
  }, [selectedMonth, selectedYear, selectedPeriod]);

  // ── Default category selection ──────────────────────────────────
  useEffect(() => {
    if (!selectedCategoryId && categories.length > 0) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [categories, selectedCategoryId]);

  // ── Dirty-form guard ────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  // ── resetCostForm ───────────────────────────────────────────────
  const resetCostForm = () => {
    setName("");
    setAmount("");
    setIncludesVat(false);
    setSelectedCategoryId(categories[0]?.id || "");
    setMonth(selectedMonth);
    setYear(selectedYear);
    setIsFixed(false);
    setFixedStartPeriod(buildPeriod(selectedYear, "January"));
    setFixedEndPeriod("");
    setEditingCostId(null);
  };

  // ── Category handlers ───────────────────────────────────────────
  const addCategory = async () => {
    const trimmed = newCategoryInput.trim();

    if (!trimmed) {
      pushToast("Please enter a category name.", "error");
      return;
    }

    if (
      categories.some((cat) => cat.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      pushToast("That category already exists.", "info");
      return;
    }

    setIsSavingCategory(true);

    const { data, error } = await supabase
      .from("categories")
      .insert([{ name: trimmed }])
      .select();

    setIsSavingCategory(false);

    if (error) {
      console.error("Error adding category:", error);
      pushToast("Failed to add category.", "error");
      return;
    }

    if (data && data.length > 0) {
      const created: Category = {
        id: String(data[0].id),
        name: String(data[0].name),
        created_at: data[0].created_at ? String(data[0].created_at) : null,
        user_id: data[0].user_id ? String(data[0].user_id) : null,
      };

      setCategories((prev) =>
        [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
      );
      setSelectedCategoryId(created.id);
    } else {
      await fetchCategories();
    }

    setNewCategoryInput("");
    pushToast(`Category "${trimmed}" added.`, "success");
  };

  const saveCategoryRename = async () => {
    if (!editingCategoryId) return;

    const trimmed = editingCategoryName.trim();

    if (!trimmed) {
      pushToast("Category name cannot be empty.", "error");
      return;
    }

    const duplicate = categories.find(
      (cat) =>
        cat.id !== editingCategoryId &&
        cat.name.toLowerCase() === trimmed.toLowerCase()
    );

    if (duplicate) {
      pushToast("Another category already uses that name.", "error");
      return;
    }

    setIsSavingCategory(true);

    const oldCategory = categories.find((cat) => cat.id === editingCategoryId);
    const oldName = oldCategory?.name || "";

    const { error } = await supabase
      .from("categories")
      .update({ name: trimmed })
      .eq("id", editingCategoryId);

    if (!error && oldName) {
      await supabase
        .from("costs")
        .update({ category: trimmed })
        .eq("category_id", editingCategoryId);

      setCosts((prev) =>
        prev.map((cost) =>
          cost.category_id === editingCategoryId
            ? { ...cost, category: trimmed }
            : cost
        )
      );
    }

    setIsSavingCategory(false);

    if (error) {
      console.error("Error renaming category:", error);
      pushToast("Failed to rename category.", "error");
      return;
    }

    setCategories((prev) =>
      prev
        .map((cat) =>
          cat.id === editingCategoryId ? { ...cat, name: trimmed } : cat
        )
        .sort((a, b) => a.name.localeCompare(b.name))
    );

    setEditingCategoryId(null);
    setEditingCategoryName("");
    pushToast("Category renamed.", "success");
  };

  const deleteCategory = async (categoryToDelete: Category) => {
    const usageCount = costs.filter(
      (cost) =>
        cost.category_id === categoryToDelete.id ||
        (cost.category || "").toLowerCase() ===
          categoryToDelete.name.toLowerCase()
    ).length;

    if (usageCount > 0) {
      pushToast(
        `Category is used by ${usageCount} cost record(s). Reassign them first.`,
        "error"
      );
      return;
    }

    setIsSavingCategory(true);

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryToDelete.id);

    setIsSavingCategory(false);

    if (error) {
      console.error("Error deleting category:", error);
      pushToast("Failed to delete category.", "error");
      return;
    }

    setCategories((prev) =>
      prev.filter((cat) => cat.id !== categoryToDelete.id)
    );

    if (selectedCategoryId === categoryToDelete.id) {
      const remaining = categories.filter(
        (cat) => cat.id !== categoryToDelete.id
      );
      setSelectedCategoryId(remaining[0]?.id || "");
    }

    pushToast(`Category "${categoryToDelete.name}" deleted.`, "success");
  };

  // ── Revenue handler ─────────────────────────────────────────────
  const saveRevenue = async (duplicateRevenuePeriods: string[]) => {
    if (!revenueInput.trim()) {
      pushToast("Please enter revenue.", "error");
      return;
    }

    const parsedRevenue = Number(revenueInput);

    if (Number.isNaN(parsedRevenue) || parsedRevenue < 0) {
      pushToast("Please enter a valid revenue amount.", "error");
      return;
    }

    if (duplicateRevenuePeriods.includes(selectedPeriod)) {
      pushToast(
        `Multiple revenue rows exist for ${getPeriodLabel(
          selectedPeriod
        )}. Clean them in Supabase first.`,
        "error"
      );
      return;
    }

    // If the user flagged the amount as VAT-inclusive, extract the net (ex-VAT) amount
    // by dividing by 1.2. Never subtract a percentage directly.
    const netRevenue = revenueIncludesVat
      ? Math.round(parsedRevenue / 1.2)
      : parsedRevenue;

    const payload = {
      month: selectedMonth,
      amount: netRevenue,
      period: selectedPeriod,
    };

    const existingRevenue = revenues.find((r) => r.period === selectedPeriod);

    setIsSavingRevenue(true);

    if (existingRevenue) {
      const { data, error } = await supabase
        .from("revenues")
        .update(payload)
        .eq("id", existingRevenue.id)
        .select();

      setIsSavingRevenue(false);

      if (error) {
        console.error("Error updating revenue:", error);
        pushToast("Failed to update revenue.", "error");
        return;
      }

      if (data && data.length > 0) {
        const updated: Revenue = {
          id: Number(data[0].id),
          month: String(data[0].month),
          amount: Number(data[0].amount),
          period: String(data[0].period),
          created_at: data[0].created_at ? String(data[0].created_at) : null,
          updated_at: data[0].updated_at ? String(data[0].updated_at) : null,
          user_id: data[0].user_id ? String(data[0].user_id) : null,
        };

        setRevenues((prev) =>
          prev.map((r) => (r.id === updated.id ? updated : r))
        );
      } else {
        await fetchRevenues();
      }

      setRevenueIncludesVat(false);
      pushToast(
        `Revenue for ${getPeriodLabel(selectedPeriod)} updated.`,
        "success"
      );
      return;
    }

    const { data, error } = await supabase
      .from("revenues")
      .insert([payload])
      .select();

    setIsSavingRevenue(false);

    if (error) {
      console.error("Error saving revenue:", error);
      pushToast("Failed to save revenue.", "error");
      return;
    }

    if (data && data.length > 0) {
      const inserted: Revenue = {
        id: Number(data[0].id),
        month: String(data[0].month),
        amount: Number(data[0].amount),
        period: String(data[0].period),
        created_at: data[0].created_at ? String(data[0].created_at) : null,
        updated_at: data[0].updated_at ? String(data[0].updated_at) : null,
        user_id: data[0].user_id ? String(data[0].user_id) : null,
      };

      setRevenues((prev) => [...prev, inserted]);
    } else {
      await fetchRevenues();
    }

    setRevenueIncludesVat(false);
    pushToast(
      `Revenue for ${getPeriodLabel(selectedPeriod)} saved.`,
      "success"
    );
  };

  // ── Cost handlers ───────────────────────────────────────────────
  const addCost = async () => {
    if (!name.trim() || !amount.trim()) {
      pushToast("Please fill in both cost name and amount.", "error");
      return;
    }

    const parsedAmount = Number(amount);

    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      pushToast("Please enter a valid positive cost amount.", "error");
      return;
    }

    // VAT stripping: divide by 1.2 (NOT subtract 20%) to get the net amount
    // VAT stripping: divide by 1.2, then round to nearest integer.
    // The DB `amount` column is bigint — it only accepts whole numbers.
    // Math.round(800 / 1.2) = 667, Math.round(1000 / 1.2) = 833.
    const effectiveAmount = includesVat
      ? Math.round(parsedAmount / 1.2)
      : parsedAmount;

    const chosenCategory = categories.find(
      (cat) => cat.id === selectedCategoryId
    );

    const rowPeriod = buildPeriod(year, month);

    if (!isValidPeriod(rowPeriod)) {
      pushToast("Month and year do not form a valid period.", "error");
      return;
    }

    if (isFixed) {
      if (!isValidPeriod(fixedStartPeriod)) {
        pushToast("Start period must be a valid YYYY-MM value.", "error");
        return;
      }

      if (fixedEndPeriod.trim() && !isValidPeriod(fixedEndPeriod)) {
        pushToast("End period must be a valid YYYY-MM value.", "error");
        return;
      }

      if (
        fixedEndPeriod.trim() &&
        fixedStartPeriod.localeCompare(fixedEndPeriod) > 0
      ) {
        pushToast("Start period must be before end period.", "error");
        return;
      }
    }

    const payload = {
      name: name.trim(),
      // Amount stored as integer cents-equivalent; effectiveAmount is already net-of-VAT
      amount: effectiveAmount,
      category: chosenCategory?.name ?? "Uncategorized",
      category_id: chosenCategory ? selectedCategoryId : null,
      month,
      year,
      period: rowPeriod,
      is_fixed: isFixed,
      start_period: isFixed ? fixedStartPeriod : null,
      end_period: isFixed && fixedEndPeriod.trim() ? fixedEndPeriod : null,
      is_active: true,
      // Explicit boolean default to satisfy NOT NULL constraint
      includes_vat: includesVat ?? false,
      updated_at: new Date().toISOString(),
    };

    setIsSavingCost(true);

    if (editingCostId !== null) {
      const { data, error } = await supabase
        .from("costs")
        .update(payload)
        .eq("id", editingCostId)
        .select();

      setIsSavingCost(false);

      if (error) {
        console.error(
          "Error updating cost — code:", error.code,
          "| message:", error.message,
          "| details:", error.details,
          "| hint:", error.hint
        );
        pushToast(`Failed to update cost: ${error.message ?? "unknown error"}`, "error");
        return;
      }

      if (data && data.length > 0) {
        const updated = data[0];

        const updatedCost: Cost = {
          id: Number(updated.id),
          name: String(updated.name),
          amount: Number(updated.amount),
          category: updated.category ? String(updated.category) : null,
          category_id: updated.category_id
            ? String(updated.category_id)
            : null,
          month: String(updated.month),
          year: Number(updated.year),
          period: String(updated.period),
          is_fixed: Boolean(updated.is_fixed),
          start_period: updated.start_period
            ? String(updated.start_period)
            : null,
          end_period: updated.end_period ? String(updated.end_period) : null,
          is_active:
            updated.is_active === null || updated.is_active === undefined
              ? true
              : Boolean(updated.is_active),
          includes_vat: Boolean(updated.includes_vat),
          created_at: updated.created_at ? String(updated.created_at) : null,
          updated_at: updated.updated_at ? String(updated.updated_at) : null,
          user_id: updated.user_id ? String(updated.user_id) : null,
        };

        setCosts((prev) =>
          prev.map((cost) =>
            cost.id === updatedCost.id ? updatedCost : cost
          )
        );
      } else {
        await fetchCosts();
      }

      pushToast("Cost updated successfully.", "success");
      resetCostForm();
      return;
    }

    const { data, error } = await supabase
      .from("costs")
      .insert([payload])
      .select();

    setIsSavingCost(false);

    if (error) {
      console.error(
        "Error adding cost — code:", error.code,
        "| message:", error.message,
        "| details:", error.details,
        "| hint:", error.hint
      );
      pushToast(`Failed to add cost: ${error.message ?? "unknown error"}`, "error");
      return;
    }

    if (data && data.length > 0) {
      const inserted = data[0];

      const newCost: Cost = {
        id: Number(inserted.id),
        name: String(inserted.name),
        amount: Number(inserted.amount),
        category: inserted.category ? String(inserted.category) : null,
        category_id: inserted.category_id
          ? String(inserted.category_id)
          : null,
        month: String(inserted.month),
        year: Number(inserted.year),
        period: String(inserted.period),
        is_fixed: Boolean(inserted.is_fixed),
        start_period: inserted.start_period
          ? String(inserted.start_period)
          : null,
        end_period: inserted.end_period ? String(inserted.end_period) : null,
        is_active:
          inserted.is_active === null || inserted.is_active === undefined
            ? true
            : Boolean(inserted.is_active),
        includes_vat: Boolean(inserted.includes_vat),
        created_at: inserted.created_at ? String(inserted.created_at) : null,
        updated_at: inserted.updated_at ? String(inserted.updated_at) : null,
        user_id: inserted.user_id ? String(inserted.user_id) : null,
      };

      setCosts((prev) => [...prev, newCost]);
    } else {
      await fetchCosts();
    }

    pushToast("Cost added successfully.", "success");
    resetCostForm();
  };

  const startEditingCost = (cost: Cost) => {
    setEditingCostId(cost.id);
    setName(cost.name);
    setAmount(String(cost.amount));
    setSelectedCategoryId(
      cost.category_id ||
        categories.find((cat) => cat.name === (cost.category || ""))?.id ||
        ""
    );
    setMonth(cost.month);
    setYear(cost.year);
    setIsFixed(cost.is_fixed);
    setFixedStartPeriod(cost.start_period || cost.period);
    setFixedEndPeriod(cost.end_period || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
    pushToast(`Editing "${cost.name}".`, "info");
  };

  const duplicateCost = async (cost: Cost) => {
    const payload = {
      name: `${cost.name} Copy`,
      amount: cost.amount,
      category: cost.category,
      category_id: cost.category_id,
      month: cost.month,
      year: cost.year,
      period: cost.period,
      is_fixed: cost.is_fixed,
      start_period: cost.start_period,
      end_period: cost.end_period,
      is_active: cost.is_active,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("costs")
      .insert([payload])
      .select();

    if (error) {
      console.error("Error duplicating cost:", error);
      pushToast("Failed to duplicate cost.", "error");
      return;
    }

    if (data && data.length > 0) {
      const inserted = data[0];

      const newCost: Cost = {
        id: Number(inserted.id),
        name: String(inserted.name),
        amount: Number(inserted.amount),
        category: inserted.category ? String(inserted.category) : null,
        category_id: inserted.category_id
          ? String(inserted.category_id)
          : null,
        month: String(inserted.month),
        year: Number(inserted.year),
        period: String(inserted.period),
        is_fixed: Boolean(inserted.is_fixed),
        start_period: inserted.start_period
          ? String(inserted.start_period)
          : null,
        end_period: inserted.end_period ? String(inserted.end_period) : null,
        is_active:
          inserted.is_active === null || inserted.is_active === undefined
            ? true
            : Boolean(inserted.is_active),
        includes_vat: Boolean(inserted.includes_vat),
        created_at: inserted.created_at ? String(inserted.created_at) : null,
        updated_at: inserted.updated_at ? String(inserted.updated_at) : null,
        user_id: inserted.user_id ? String(inserted.user_id) : null,
      };

      setCosts((prev) => [...prev, newCost]);
      pushToast(`Duplicated "${cost.name}".`, "success");
    }
  };

  const addCostBulk = async (rows: BulkCostInput[]) => {
    const validRows = rows.filter((r) => r.name.trim() && r.amount > 0);

    if (validRows.length === 0) {
      pushToast("No valid rows to save.", "error");
      return;
    }

    setIsSavingCost(true);

    const payloads = validRows.map((row) => {
      const chosenCategory = categories.find((cat) => cat.id === row.categoryId);
      return {
        name: row.name.trim(),
        amount: row.amount,
        category: chosenCategory?.name ?? "Uncategorized",
        category_id: chosenCategory ? row.categoryId : null,
        month: row.month,
        year: row.year,
        period: row.period,
        is_fixed: row.isFixed,
        start_period: row.isFixed ? row.period : null,
        end_period: null,
        is_active: true,
        updated_at: new Date().toISOString(),
      };
    });

    const { data, error } = await supabase.from("costs").insert(payloads).select();

    setIsSavingCost(false);

    if (error) {
      console.error("Error bulk inserting costs:", error);
      pushToast("Failed to save bulk costs.", "error");
      return;
    }

    if (data && data.length > 0) {
      const newCosts: Cost[] = data.map((inserted) => ({
        id: Number(inserted.id),
        name: String(inserted.name),
        amount: Number(inserted.amount),
        category: inserted.category ? String(inserted.category) : null,
        category_id: inserted.category_id ? String(inserted.category_id) : null,
        month: String(inserted.month),
        year: Number(inserted.year),
        period: String(inserted.period),
        is_fixed: Boolean(inserted.is_fixed),
        start_period: inserted.start_period ? String(inserted.start_period) : null,
        end_period: inserted.end_period ? String(inserted.end_period) : null,
        is_active:
          inserted.is_active === null || inserted.is_active === undefined
            ? true
            : Boolean(inserted.is_active),
        includes_vat: Boolean(inserted.includes_vat),
        created_at: inserted.created_at ? String(inserted.created_at) : null,
        updated_at: inserted.updated_at ? String(inserted.updated_at) : null,
        user_id: inserted.user_id ? String(inserted.user_id) : null,
      }));
      setCosts((prev) => [...prev, ...newCosts]);
    } else {
      await fetchCosts();
    }

    pushToast(`${validRows.length} cost(s) added successfully.`, "success");
  };

  const refetchAll = async () => {
    await Promise.all([fetchCategories(), fetchCosts(), fetchRevenues()]);
  };

  const cancelEditing = () => {
    resetCostForm();
    pushToast("Edit cancelled.", "info");
  };

  const confirmDeleteCost = async (deleteTarget: Cost) => {
    const { error } = await supabase
      .from("costs")
      .delete()
      .eq("id", deleteTarget.id);

    if (error) {
      console.error("Error deleting cost:", error);
      pushToast("Failed to delete cost.", "error");
      return;
    }

    setCosts((prev) => prev.filter((cost) => cost.id !== deleteTarget.id));

    if (editingCostId === deleteTarget.id) {
      resetCostForm();
    }

    pushToast("Cost deleted successfully.", "success");
  };

  // ── Return ──────────────────────────────────────────────────────
  return {
    costs,
    revenues,
    categories,
    isLoadingInitial,
    isSavingRevenue,
    isSavingCost,
    isSavingCategory,
    toasts,
    pushToast,
    revenueInput,
    setRevenueInput,
    revenueIncludesVat,
    setRevenueIncludesVat,
    saveRevenue,
    newCategoryInput,
    setNewCategoryInput,
    editingCategoryId,
    setEditingCategoryId,
    editingCategoryName,
    setEditingCategoryName,
    addCategory,
    saveCategoryRename,
    deleteCategory,
    name,
    setName,
    amount,
    setAmount,
    includesVat,
    setIncludesVat,
    selectedCategoryId,
    setSelectedCategoryId,
    month,
    setMonth,
    year,
    setYear,
    isFixed,
    setIsFixed,
    fixedStartPeriod,
    setFixedStartPeriod,
    fixedEndPeriod,
    setFixedEndPeriod,
    editingCostId,
    isDirty,
    addCost,
    addCostBulk,
    startEditingCost,
    duplicateCost,
    cancelEditing,
    confirmDeleteCost,
    refetchAll,
    setCosts,
  };
}
