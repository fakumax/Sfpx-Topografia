import { IDatePickerStrings } from "@fluentui/react";

export const datePickerStrings: IDatePickerStrings = {
    months: [
        "Enero",
        "Febrero",
        "Marzo",
        "Abril",
        "Mayo",
        "Junio",
        "Julio",
        "Agosto",
        "Septiembre",
        "Octubre",
        "Noviembre",
        "Diciembre",
    ],
    shortMonths: [
        "Ene",
        "Feb",
        "Mar",
        "Abr",
        "May",
        "Jun",
        "Jul",
        "Ago",
        "Sep",
        "Oct",
        "Nov",
        "Dic",
    ],
    days: [
        "Domingo",
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado",
    ],
    shortDays: ["D", "L", "M", "M", "J", "V", "S"],
    goToToday: "Ir a hoy",
    prevMonthAriaLabel: "Mes anterior",
    nextMonthAriaLabel: "Mes siguiente",
    prevYearAriaLabel: "Año anterior",
    nextYearAriaLabel: "Año siguiente",
};

export function formateDate(dateString?: string | Date): string {
    if (!dateString) return "";
    const date = typeof dateString === "string" ? new Date(dateString) : dateString;
    if (isNaN(date.getTime())) return "";
    return date.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatNamePeople(people: any[]): string {
    if (!people || people.length === 0) {
        return "";
    }
    const names = people.map((person: any) => {
        let name = person.Name || person.text || person.EMail;
        name = name.replace(/\s*\([^)]*\)/g, "");
        return name.trim();
    });
    return names.join("; ");
}