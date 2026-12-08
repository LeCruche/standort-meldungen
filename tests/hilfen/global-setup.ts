import 'dotenv/config';
import { rm } from 'node:fs/promises';
import { vorlageEntfernen, vorlageErstellen } from './datenbank';
import { RUECKVERFOLGUNG_ORDNER } from './rueckverfolgung';

export async function setup(): Promise<void> {
  await rm(RUECKVERFOLGUNG_ORDNER, { recursive: true, force: true });
  await vorlageErstellen();
}

export async function teardown(): Promise<void> {
  await vorlageEntfernen();
}
