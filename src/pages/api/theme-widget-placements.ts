import type {APIRoute} from 'astro';
import {hasPermission} from '@emdash-cms/auth';
import {previewHeaders} from '../../lib/draft-preview';
import {getThemeWidgetSettings, parseThemeWidgetUpdate, updateThemeWidgetSettings} from '../../lib/theme-widget-settings';

export const prerender = false;
const reply = (body: unknown, status = 200) => Response.json(body, {status, headers: previewHeaders});

export const GET: APIRoute = async ({locals: {user, emdash}}) => {
  if (!user) return reply({error: 'Sign in to continue.'}, 401);
  if (!hasPermission(user, 'widgets:read')) return reply({error: 'You do not have permission to view widgets.'}, 403);
  if (!emdash?.db) return reply({error: 'Widget settings are unavailable.'}, 503);
  return reply({items: await getThemeWidgetSettings(emdash.db), canManage: hasPermission(user, 'widgets:manage'),
    canManageSettings: hasPermission(user, 'settings:manage')});
};

export const PUT: APIRoute = async ({request, locals: {user, emdash}}) => {
  if (!user) return reply({error: 'Sign in to continue.'}, 401);
  if (!hasPermission(user, 'widgets:manage') || request.headers.get('X-EmDash-Request') !== '1') {
    return reply({error: 'Widget changes were not authorized.'}, 403);
  }
  if (!emdash?.db) return reply({error: 'Widget settings are unavailable.'}, 503);
  const change = parseThemeWidgetUpdate(await request.json().catch(() => undefined));
  if (!change) return reply({error: 'Enter a valid widget and setting.'}, 400);
  return reply(await updateThemeWidgetSettings(emdash.db, change));
};
