import {fileURLToPath} from 'node:url';

const style = fileURLToPath(new URL('./admin-widgets.css', import.meta.url)).replaceAll('\\', '/');

export function adaptStarterWidgets(source) {
  let code = source;
  function replace(from, to, scope) {
    const start = code.indexOf(scope);
    const index = start < 0 ? -1 : code.indexOf(from, start);
    if (index < 0) throw new Error(`EmDash bileşen ekranı değişti: ${scope}`);
    code = code.slice(0, index) + to + code.slice(index + from.length);
  }
  const widgets = 'function Widgets() {';
  const panel = 'function WidgetAreaPanel(';
  replace('className: "min-w-[768px] grid grid-cols-12 gap-6"', 'className: "starter-admin-widgets"', widgets);
  replace('className: "col-span-4"', 'className: "starter-admin-widget-palette"', widgets);
  replace('className: "col-span-8 space-y-4"', 'className: "space-y-4 min-w-0"', widgets);
  replace('area,\n\t\t\t\t\t\t\t\texpandedWidgets,', `area,
              quickAdd: jsx(StarterWidgetPicker, {area, components, mutation: createWidgetMutation}),
              expandedWidgets,`, widgets);
  replace('activeWidget.type,', 'starterWidgetType(_t, activeWidget.type),', widgets);
  replace('area, expandedWidgets,', 'area, quickAdd, expandedWidgets,', panel);
  replace('hasWidgets ? /* @__PURE__ */ jsx(SortableContext, {', 'quickAdd, hasWidgets ? /* @__PURE__ */ jsx(SortableContext, {', panel);
  replace('widget.type,', 'starterWidgetType(_t3, widget.type),', 'function WidgetItem(');
  return `import ${JSON.stringify(style)};

function starterWidgetType(t, type) {
  const types = {
    content: {id: 'ESoS5n', message: 'Content Block'},
    menu: {id: 'zucql+', message: 'Menu'},
    component: {id: 'dK3Z9j', message: 'Component'}
  };
  return types[type] ? t(types[type]) : type;
}

function StarterWidgetPicker({area, components, mutation}) {
  const {_ : t} = useLingui();
  const [selected, setSelected] = React$1.useState('');
  const locked = React$1.useRef(false);
  const control = React$1.useRef(null);
  const choices = [
    ...BUILTIN_WIDGETS.map(item => ({id: item.id, label: t(item.label), input: item.input})),
    ...components.map(item => ({id: item.id, label: CORE_WIDGET_META[item.id] ? t(CORE_WIDGET_META[item.id].label) : item.label,
      input: {type: 'component', componentId: item.id}}))
  ];
  const submit = async event => {
    event.preventDefault();
    const choice = choices.find(item => item.id === selected);
    if (!choice || locked.current || mutation.isPending) return;
    locked.current = true;
    try {
      await mutation.mutateAsync({areaName: area.name, input: {...choice.input, title: choice.label}});
      setSelected('');
      control.current?.focus();
    } catch {
      control.current?.focus();
    } finally {
      locked.current = false;
    }
  };
  const pickerId = React$1.useId();
  return jsxs('form', {className: 'starter-admin-widget-picker', 'aria-label': area.label, onSubmit: submit, children: [
    jsxs('div', {children: [
      jsx('label', {htmlFor: pickerId, children: t({id: 'starter.widget.choose', message: 'Choose a widget'})}),
      jsxs('select', {id: pickerId, ref: control, value: selected, onChange: event => setSelected(event.currentTarget.value),
        children: [jsx('option', {value: '', children: t({id: 'starter.widget.type', message: 'Widget type'})}),
          ...choices.map(item => jsx('option', {value: item.id, children: item.label}, item.id))]})
    ]}),
    jsx(Button, {type: 'submit', variant: 'outline', disabled: !selected || mutation.isPending,
      children: t({id: 'starter.widget.add', message: 'Add to area'})})
  ]});
}

${code}`;
}
