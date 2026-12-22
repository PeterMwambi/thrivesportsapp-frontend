import type { InputRegistry } from "@/src/types/form";

import {
  TextInput,
  EmailInput,
  NumberInput,
  DateInput,
  TimeInput,
  DateTimeInput,
  HiddenInput,
  TelephoneInput
} from "./text-input";

import { PasswordInput } from "./password-input";

import {
  IconTextInput,
  IconEmailInput,
  IconPasswordInput,
  IconNumberInput,
  IconDateInput,
  IconTimeInput
} from "./icon-input";

import { TextareaInput } from "./textarea-input";
import { FileInput } from "./file-input";
import { EquipmentInput } from "./equipment-input";
import { ActivitiesInput } from "./activities-input";
import { SelectInput } from "./select-input";
import { MultiSelectInput } from "./multi-select-input";
import { CheckboxInput } from "./checkbox-input";
import { SwitchInput } from "./switch-input";

export const Registry = {
  registered: {
    text: TextInput,
    email: EmailInput,
    password: PasswordInput,
    number: NumberInput,
    tel: TelephoneInput,
    date: DateInput,
    time: TimeInput,
    "datetime-local": DateTimeInput,
    hidden: HiddenInput,

    "icon-text": IconTextInput,
    "icon-email": IconEmailInput,
    "icon-password": IconPasswordInput,
    "icon-number": IconNumberInput,
    "icon-date": IconDateInput,
    "icon-time": IconTimeInput,

    textarea: TextareaInput,
    file: FileInput
  },

  controlled: {
    select: SelectInput,
    "multi-select": MultiSelectInput,
    checkbox: CheckboxInput,
    switch: SwitchInput,
    equipment: EquipmentInput,
    activities: ActivitiesInput
  }
} satisfies InputRegistry;
