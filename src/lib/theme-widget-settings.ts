import {OptionsRepository} from 'emdash';
import {themeWidgetPlacements} from './theme-widget-placements.mjs';

type Database = ConstructorParameters<typeof OptionsRepository>[0];
type PlacementId = keyof typeof themeWidgetPlacements;
type Fields = Record<string, string>;
type FieldDefinitions = Record<string, {fallback: string; maxLength: number}>;
type Placement = {visible: boolean; fields: Fields};
type Update = {id: PlacementId; visible: boolean} | {id: PlacementId; fields: Fields};

const ids = Object.keys(themeWidgetPlacements) as PlacementId[];
const key = (id: PlacementId, property: 'visible' | 'fields') => `ecms:theme-widget:${id}:${property}`;

function fieldDefinitions(id: PlacementId): FieldDefinitions {
  const placement = themeWidgetPlacements[id];
  return 'fields' in placement ? placement.fields : {};
}

function record(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function validText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.length <= maxLength && !/[\u0000-\u001f\u007f]/u.test(value);
}

export async function getThemeWidgetSettings(db?: Database): Promise<Record<PlacementId, Placement>> {
  const values = db ? await new OptionsRepository(db).getMany(ids.flatMap(id => [key(id, 'visible'), key(id, 'fields')])) : undefined;
  return Object.fromEntries(ids.map(id => {
    const storedFields = record(values?.get(key(id, 'fields')));
    const fields = Object.fromEntries(Object.entries(fieldDefinitions(id)).map(([name, {fallback, maxLength}]) => {
      const value = storedFields?.[name];
      return [name, validText(value, maxLength) && value.trim() ? value.trim() : fallback];
    }));
    return [id, {visible: values?.get(key(id, 'visible')) !== false, fields}];
  })) as Record<PlacementId, Placement>;
}

export function parseThemeWidgetUpdate(input: unknown): Update | undefined {
  const body = record(input);
  if (!body || typeof body.id !== 'string' || !Object.hasOwn(themeWidgetPlacements, body.id)) return;
  const id = body.id as PlacementId;
  if (typeof body.visible === 'boolean' && Object.keys(body).length === 2) return {id, visible: body.visible};
  const values = record(body.fields);
  const definitions = Object.entries(fieldDefinitions(id));
  if (!values || !definitions.length || Object.keys(body).length !== 2 || Object.keys(values).length !== definitions.length) return;
  const fields: Fields = {};
  for (const [name, {maxLength}] of definitions) {
    const value = values[name];
    if (!validText(value, maxLength)) return;
    fields[name] = value.trim();
  }
  return {id, fields};
}

export async function updateThemeWidgetSettings(db: Database, update: Update) {
  const options = new OptionsRepository(db);
  const {id} = update;
  if ('visible' in update) {
    if (update.visible) await options.delete(key(id, 'visible'));
    else await options.set(key(id, 'visible'), false);
    return update;
  }
  await options.set(key(id, 'fields'), update.fields);
  const fields = Object.fromEntries(Object.entries(fieldDefinitions(id)).map(([name, {fallback}]) =>
    [name, update.fields[name] || fallback]));
  return {id, fields};
}
