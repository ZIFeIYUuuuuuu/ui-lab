import React from "react";
import { DatePicker, defaultDatePickerStrings } from "@fluentui/react-datepicker-compat";
import { Field } from "@fluentui/react-field";
import { makeStyles } from "@griffel/react";
const useStyles = makeStyles({
  control: {
    maxWidth: "300px"
  }
});
const localizedStrings = {
  ...defaultDatePickerStrings,
  days: ["Domingo", "Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado"],
  shortDays: ["D", "L", "M", "M", "J", "V", "S"],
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
    "Diciembre"
  ],
  shortMonths: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  goToToday: "Ir a hoy"
};
const onFormatDate = (date) => {
  return !date ? "" : `${localizedStrings.months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};
export const Localized = (props) => {
  const styles = useStyles();
  return <Field label="Selecciona una fecha">
      <DatePicker
    strings={localizedStrings}
    className={styles.control}
    formatDate={onFormatDate}
    placeholder="Selecciona una fecha..."
    {...props}
  />
    </Field>;
};

export default Localized;
