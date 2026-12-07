export const LANGS = ["en", "ur", "zh"] as const;
export type Lang = typeof LANGS[number];

export const T: Record<Lang, Record<string, string>> = {
  en: { search: "Search", available: "Available", outOfStock: "Out of Stock", onTheWay: "On the Way", order: "Order", name: "Your Name", phone: "Phone", weight: "Weight (kg)", feet: "Length (feet)", submit: "Place Order", admin: "Admin", home: "Home" },
  ur: { search: "تلاش", available: "دستیاب", outOfStock: "اسٹاک ختم", onTheWay: "راستے میں", order: "آرڈر", name: "نام", phone: "فون", weight: "وزن (کلو)", feet: "لمبائی (فٹ)", submit: "آرڈر کریں", admin: "ایڈمن", home: "ہوم" },
  zh: { search: "搜索", available: "有货", outOfStock: "缺货", onTheWay: "在途中", order: "订购", name: "姓名", phone: "电话", weight: "重量 (公斤)", feet: "长度 (英尺)", submit: "下订单", admin: "管理员", home: "首页" }
};
