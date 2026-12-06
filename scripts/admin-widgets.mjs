import {fileURLToPath} from 'node:url';
import {themeWidgetPlacements, themeWidgetSections} from '../src/lib/theme-widget-placements.mjs';

const stylesheet = fileURLToPath(new URL('./admin-widgets.css', import.meta.url)).replaceAll('\\', '/');

export function adaptStarterWidgets(source) {
  let code = source;
  function replace(scope, from, to) {
    const start = code.indexOf(scope);
    const index = start < 0 ? -1 : code.indexOf(from, start);
    if (index < 0) throw new Error('EmDash widget integration changed: '+scope);
    code = code.slice(0, index) + to + code.slice(index + from.length);
  }
  const manager = 'function Widgets() {';
  const panel = 'function WidgetAreaPanel(';
  replace(manager, 'className: "overflow-x-auto",', 'className: "starter-admin-widget-manager",');
  replace(manager, 'className: "min-w-[768px] grid grid-cols-12 gap-6"', 'className: "starter-admin-widgets"');
  replace(manager, 'className: "col-span-4"', 'className: "starter-admin-widget-palette"');
  replace(manager, 'className: "col-span-8 space-y-4"', 'className: "space-y-4 min-w-0"');
  replace(manager, 'children: areas.length === 0 ? /* @__PURE__ */ jsx("div", {',
    "children: [jsx(StarterMissingWidgetAreas, {areas}, 'built-in-areas'), areas.length === 0 ? /* @__PURE__ */ jsx(\"div\", {");
  replace(manager, '}) : areas.map((area) => /* @__PURE__ */ jsx(WidgetAreaPanel, {',
    "}, 'empty') : areas.map((area) => /* @__PURE__ */ jsx(WidgetAreaPanel, {");
  replace(manager, 'area,\n\t\t\t\t\t\t\t\texpandedWidgets,', `area,
    quickAdd: jsx(StarterWidgetPicker, {area, components, mutation: createWidgetMutation}),
    expandedWidgets,`);
  replace(manager, 'activeWidget.type,', 'starterWidgetType(_t, activeWidget.type),');
  replace(manager, '}, area.id))', "}, area.id))]");
  replace(panel, 'area, expandedWidgets,', 'area, quickAdd, expandedWidgets,');
  replace(panel, 'const hasWidgets =', 'const hasDefaults = starterWidgetSections[area.name]?.nativeArea === true;\n\tconst hasWidgets =');
  const dropZone = '/* @__PURE__ */ jsxs("div", {\n\t\t\t\tref: setDropRef,';
  replace(panel, dropZone, 'hasDefaults && jsx(StarterWidgetDefaults, {name: area.name}),\n\t\t\t'+dropZone);
  replace(panel, 'hasWidgets ? /* @__PURE__ */ jsx(SortableContext, {', `hasDefaults && jsx('h4', {
            className: 'starter-admin-widget-group', children: _t2({id: 'starter.widget.extra', message: 'Additional widgets'})
          }), quickAdd, hasWidgets ? /* @__PURE__ */ jsx(SortableContext, {`);
  replace(panel, 'className: "text-center py-8 text-kumo-subtle",\n\t\t\t\t\t\tchildren: _t2({\n\t\t\t\t\t\t\tid: "M8OJ5W",', `className: hasDefaults ? 'text-sm text-kumo-subtle' : 'text-center py-8 text-kumo-subtle',
            children: hasDefaults ? _t2({id: 'starter.widget.noExtra', message: 'No additional widgets yet.'}) : _t2({
              id: "M8OJ5W",`);
  replace('function WidgetItem(', 'widget.type,', 'starterWidgetType(_t3, widget.type),');

  return `import ${JSON.stringify(stylesheet)};

const starterWidgetSections = ${JSON.stringify(themeWidgetSections)};
const starterWidgetPlacements = ${JSON.stringify(themeWidgetPlacements)};
const starterThemeWidgetQuery = {queryKey: ['starter-theme-widget-placements'], queryFn: () => starterThemeWidgetRequest()};

async function starterThemeWidgetRequest(change) {
  const response = await fetch('/api/theme-widget-placements/', change ? {method: 'PUT',
    headers: {'Content-Type': 'application/json', 'X-EmDash-Request': '1'}, body: JSON.stringify(change)} : undefined);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error('Widget request failed');
  return data;
}

function StarterMissingWidgetAreas({areas}) {
  const {_: t} = useLingui();
  const managedAreas = new Set(areas.map(({name}) => name));
  return Object.entries(starterWidgetSections).filter(([name, area]) => !area.nativeArea || !managedAreas.has(name))
    .map(([name, {label}]) => jsxs('div', {className: 'rounded-lg border bg-kumo-base', children: [
      jsx('h3', {className: 'p-4 border-b text-lg font-semibold', children: starterWidgetCopy(t, 'area.' + name, label)}),
      jsx(StarterWidgetDefaults, {name})
    ]}, name));
}

function StarterWidgetDefaults({name}) {
  const {_: t} = useLingui();
  const id = React$1.useId();
  const {data, isError, refetch} = useQuery(starterThemeWidgetQuery);
  const rows = Object.entries(starterWidgetPlacements).filter(([, placement]) => placement.area === name);
  return jsxs('section', {className: 'starter-admin-widget-defaults', 'aria-labelledby': id, children: [
    jsx('h4', {id, className: 'starter-admin-widget-group', children: t({id: 'starter.widget.defaults', message: 'Theme items'})}),
    isError && jsxs('div', {role: 'alert', children: [starterWidgetCopy(t, 'loadError', 'Widget settings could not be loaded.') + ' ',
      jsx(Button, {type: 'button', variant: 'outline', onClick: () => refetch(), children: starterWidgetCopy(t, 'retry', 'Try again')})]}),
    !data && !isError && jsx('p', {role: 'status', children: starterWidgetCopy(t, 'loading', 'Loading widget settings…')}),
    data && jsx('ul', {role: 'list', children: rows.map(([key, placement]) => jsx(StarterThemeWidgetRow, {
      id: key, placement, item: data.items[key], canManage: data.canManage, canManageSettings: data.canManageSettings
    }, key))})
  ]});
}

function StarterThemeWidgetRow({id, placement, item, canManage, canManageSettings}) {
  const {_: t} = useLingui();
  const [editing, setEditing] = React$1.useState(false);
  const client = useQueryClient();
  const formId = React$1.useId();
  const {menu, settings, fields} = placement;
  const label = starterWidgetCopy(t, id, placement.label);
  const visible = item?.visible !== false;
  const destination = menu && canManage ? {to: '/menus/$name', params: {name: menu}, search: {locale: undefined}} :
    canManageSettings && settings && {to: settings};
  const mutation = useMutation({mutationFn: starterThemeWidgetRequest, onSuccess: ({id, ...change}) => {
    client.setQueryData(starterThemeWidgetQuery.queryKey, data => ({...data,
      items: {...data.items, [id]: {...data.items[id], ...change}}}));
    setEditing(false);
  }});
  const action = (name, caption) => ({'data-widget-action': name, 'aria-label': label + ' · ' + caption, children: caption});
  const save = event => {
    event.preventDefault();
    mutation.mutate({id, fields: Object.fromEntries(new FormData(event.currentTarget))});
  };
  const toggle = () => mutation.mutate({id, visible: !visible});
  return jsxs('li', {'data-theme-widget-row': id, children: [
    jsxs('div', {className: 'starter-admin-widget-row', children: [
      jsxs('div', {children: [jsx('strong', {children: label}), !visible && jsx('p', {children: starterWidgetCopy(t, 'hidden', 'Hidden')})]}),
      jsxs('div', {className: 'starter-admin-widget-actions', children: [
        destination ? jsx(Link$1, {...destination, ...action('edit', starterWidgetCopy(t, 'edit', 'Edit'))}) : canManage && fields &&
          jsx(Button, {type: 'button', variant: 'outline', disabled: mutation.isPending, 'aria-expanded': editing,
            onClick: () => {mutation.reset(); setEditing(!editing);}, ...action('edit', starterWidgetCopy(t, 'edit', 'Edit'))}),
        canManage && jsx(Button, {type: 'button', variant: 'outline', disabled: mutation.isPending, onClick: toggle,
          ...action(visible ? 'remove' : 'restore', visible ? starterWidgetCopy(t, 'hide', 'Hide') : starterWidgetCopy(t, 'show', 'Show'))})
      ]})
    ]}),
    editing && fields && jsxs('form', {className: 'starter-admin-widget-fields', onSubmit: save, children: [
      ...Object.entries(fields).map(([name, field]) => {
        const inputId = formId + '-' + name;
        return jsxs('div', {children: [
          jsx('label', {htmlFor: inputId, children: starterWidgetCopy(t, id + '.field.' + name, field.label)}),
          jsx('input', {id: inputId, name, maxLength: field.maxLength, defaultValue: item?.fields?.[name] ?? field.fallback,
            'aria-describedby': field.help ? inputId + '-help' : undefined}),
          field.help && jsx('p', {id: inputId + '-help', children: starterWidgetCopy(t, id + '.field.' + name + '.help', field.help)})
        ]}, name);
      }),
      jsxs('div', {className: 'starter-admin-widget-actions', children: [
        jsx(Button, {type: 'submit', disabled: mutation.isPending, children: starterWidgetCopy(t, 'save', 'Save')}),
        jsx(Button, {type: 'button', variant: 'outline', disabled: mutation.isPending, onClick: () => setEditing(false), children: starterWidgetCopy(t, 'cancel', 'Cancel')})
      ]})
    ]}),
    mutation.isError && jsx('p', {className: 'starter-admin-widget-error', role: 'alert', children: starterWidgetCopy(t, 'saveError', 'Changes could not be saved. Try again.')})
  ]});
}

function starterWidgetCopy(t, key, message) {
  return t({id: 'starter.widget.' + key, message});
}

function starterWidgetType(t, type) {
  const types = {
    content: {id: 'ESoS5n', message: 'Content Block'},
    menu: {id: 'zucql+', message: 'Menu'},
    component: {id: 'dK3Z9j', message: 'Component'}
  };
  return Object.hasOwn(types, type) ? t(types[type]) : type;
}

function StarterWidgetPicker({area, components, mutation}) {
  const {_: t} = useLingui();
  const [selected, setSelected] = React$1.useState('');
  const inFlight = React$1.useRef(false);
  const control = React$1.useRef(null);
  const id = React$1.useId();
  const choices = [
    ...BUILTIN_WIDGETS.map(item => ({id: item.id, label: t(item.label), input: item.input})),
    ...components.map(item => {
      const meta = CORE_WIDGET_META[item.id];
      return {id: 'component:' + item.id, label: meta ? t(meta.label) : item.label,
        input: {type: 'component', componentId: item.id}};
    })
  ];
  const submit = async event => {
    event.preventDefault();
    const choice = choices.find(item => item.id === selected);
    if (!choice || inFlight.current || mutation.isPending) return;
    inFlight.current = true;
    try {
      await mutation.mutateAsync({areaName: area.name, input: {...choice.input, title: choice.label}});
      setSelected('');
    } catch {
      // EmDash's mutation shows the localized error.
    } finally {
      inFlight.current = false;
      control.current?.focus();
    }
  };
  return jsxs('form', {className: 'starter-admin-widget-picker', 'aria-label': area.label, onSubmit: submit, children: [
    jsxs('div', {children: [
      jsx('label', {htmlFor: id, children: t({id: 'starter.widget.choose', message: 'Choose a widget'})}),
      jsxs('select', {id, ref: control, value: selected, onChange: event => setSelected(event.currentTarget.value),
        children: [jsx('option', {value: '', children: t({id: 'starter.widget.type', message: 'Widget type'})}),
          ...choices.map(item => jsx('option', {value: item.id, children: item.label}, item.id))]})
    ]}),
    jsx(Button, {type: 'submit', variant: 'outline', disabled: !selected || mutation.isPending,
      children: t({id: 'starter.widget.add', message: 'Add to area'})})
  ]});
}

${code}`;
}
