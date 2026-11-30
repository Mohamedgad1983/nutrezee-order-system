import { htmlSafe } from '@ember/template';

const DASH = '-';
/** A108: how long without a check before the line warns instead of saying "up to date". The feed
 *  checks today/tomorrow every 30 min and later days every 2 h. */
const FRESHNESS_STALE_MS = 3 * 60 * 60 * 1000;
const KUWAIT_OFFSET_MS = 3 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * The one-line data status on the label panels (A108 wording). "checked" is when we last compared
 * with the app; "no changes since" is the app's own last edit for that day — an old time there is
 * normal and does NOT mean the page is behind, which is how the previous "last change" wording was read.
 */
export function describeFreshness(freshness, now = Date.now()) {
    if (!freshness || !freshness.last_checked_at) {
        return 'Orders data: not synced yet for this date / لم تتم مزامنة هذا التاريخ بعد';
    }
    // Kuwait is UTC+3 all year. The time is built by hand on purpose: the Fleetbase Console replaces
    // Intl.DateTimeFormat with a polyfill that ignores `timeZone` (and the locale), so the previous
    // Intl call printed UTC — three hours behind — under the word "(Kuwait)" (found 2026-11-30).
    const fmt = (iso) => {
        if (!iso) return '—';
        const time = new Date(iso).getTime();
        if (Number.isNaN(time)) return String(iso);
        const kuwait = new Date(time + KUWAIT_OFFSET_MS);
        const two = (n) => String(n).padStart(2, '0');
        return `${two(kuwait.getUTCDate())} ${MONTHS[kuwait.getUTCMonth()]}, ${two(kuwait.getUTCHours())}:${two(kuwait.getUTCMinutes())}`;
    };
    const checked = fmt(freshness.last_checked_at);
    const age = now - new Date(freshness.last_checked_at).getTime();
    if (!(age < FRESHNESS_STALE_MS)) {
        return `⚠ Orders data was last checked ${checked} (Kuwait) — it may be old / ⚠ آخر فحص للبيانات ${checked} — قد تكون قديمة`;
    }
    const since = freshness.last_change_at ? fmt(freshness.last_change_at) : null;
    return since
        ? `✔ Orders data is up to date — checked ${checked} (Kuwait) · no changes in the app since ${since} / ✔ البيانات محدَّثة — آخر فحص ${checked} · لا تعديلات في التطبيق منذ ${since}`
        : `✔ Orders data is up to date — checked ${checked} (Kuwait) / ✔ البيانات محدَّثة — آخر فحص ${checked}`;
}

export default function normalizeLabel(document) {
    const value = (input) =>
        input === null || input === undefined || input === '' ? DASH : String(input);
    const numberValue = (input) =>
        input === null || input === undefined ? DASH : String(input);
    const meals = Array.isArray(document?.meals)
        ? document.meals.map((meal) => ({
              dishName: value(meal.dish_name),
              qty: numberValue(meal.qty),
              protein: numberValue(meal.protein),
              carbs: numberValue(meal.carbs),
              fat: numberValue(meal.fat),
              calories: numberValue(meal.calories),
          }))
        : [];
    return {
        ...document,
        fullName: value(document?.full_name),
        subscription: value(document?.subscription_date_display),
        deliveryTime: value(document?.delivery_time),
        daysRemaining: numberValue(document?.days_remaining),
        deliveryMethod: value(document?.delivery_method),
        packageName: value(document?.package_name),
        mealsPerDay: numberValue(document?.meals_per_day),
        snacksPerDay: numberValue(document?.snacks_per_day),
        legacyUserId: value(document?.legacy_user_id),
        driverRef: value(document?.driver_ref),
        driverPhone: value(document?.driver_phone),
        driverName: document?.driver_name?.trim() || 'Name unavailable / الاسم غير متوفر',
        vehicleNumber: value(document?.vehicle_number),
        orderNumber: value(document?.order_number),
        area: value(document?.address?.area),
        block: value(document?.address?.block),
        street: value(document?.address?.street),
        building: value(document?.address?.building),
        floor: value(document?.address?.floor),
        flat: value(document?.address?.flat),
        direction: value(document?.address?.direction),
        phone: value(document?.phone),
        notes: value(document?.notes),
        // A78: a written note gets its own box beside the barcode; long ones print smaller to fit.
        hasNotes: value(document?.notes) !== DASH,
        notesLong: value(document?.notes).length > 100,
        meals,
        hasMeals: meals.length > 0,
        nutritionMissing: document?.meal_source === 'no_dish_source',
        totalProtein: numberValue(document?.totals?.protein),
        totalCarbs: numberValue(document?.totals?.carbs),
        totalFat: numberValue(document?.totals?.fat),
        totalCalories: numberValue(document?.totals?.calories),
        barcodeValue: value(document?.barcode_value),
        barcodeSvg: htmlSafe(document?.barcode_svg ?? ''),
    };
}
