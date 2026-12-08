/** Uhr als austauschbarer Port (TE-07). Kein Code liest die Systemzeit direkt. */
export interface Uhr {
  jetzt(): Promise<Date>;
}
