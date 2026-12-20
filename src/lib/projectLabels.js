// Arabic labels for the English values stored in Sanity `finishingType` / `deliveryDate`.
// Used only on Arabic pages, and only when the project has no Arabic value of its own. Unknown values (for example the years 2026-2030) are returned unchanged.
const FINISHING_AR = {
  'Fully Finished': 'تشطيب كامل',
  'Semi Finished': 'نصف تشطيب',
  'Core & Shell': 'على الهيكل',
  'Furnished': 'مفروش',
};
const DELIVERY_AR = {
  'Ready to Move': 'جاهز للاستلام',
  'TBD': 'يُحدد لاحقًا',
};

const lookup = (map, value) => {
  if (typeof value !== 'string') return value;
  return map[value.trim()] || value;
};

export const finishingTypeLabelAr = (value) => lookup(FINISHING_AR, value);
export const deliveryDateLabelAr = (value) => lookup(DELIVERY_AR, value);
