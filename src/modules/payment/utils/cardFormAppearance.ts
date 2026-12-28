import type { GuestyTokenizationV3Styles } from "@guestyorg/tokenization-js";

export const CARD_FORM_APPEARANCE: GuestyTokenizationV3Styles = {
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  fontSizeBase: 16,
  fontSizeMd: 14,
  fontSizeLg: 16,
  fontWeightRegular: 400,
  fontWeightBold: 600,
  borderRadius: 12,
  inputHeight: 48,
  inputPadding: 14,
  colorText: "#171725",
  colorTextError: "#d91c45",
  colorPlaceholder: "#8c8c8c",
  colorBorder: "#c6c6c6",
  colorBorderFocus: "#ee2751",
  colorFormBackground: "#ffffff",
  colorInputBackground: "transparent",
};

export const CARD_FORM_HINTS = {
  nameOnCard: { placeholder: "Name as it appears on the card" },
  zipCode: { placeholder: "XXXXX" },
};
