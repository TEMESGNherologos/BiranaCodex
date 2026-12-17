import { proxyPluginRequest } from "@/scriptorium/obsidian-host/market";

type AnyFn = (...args: unknown[]) => unknown;

export type PluginManifest = {
  id: string;
  name: string;
  version: string;
  description: string;
  author: string;
  minAppVersion?: string;
  isDesktopOnly?: boolean;
};

export type HostHooks = {
  view: HTMLElement;
  settings: HTMLElement;
  onNote: (path: string, content: string) => void;
  onNotice: (message: string) => void;
  onCommands: (commands: HostCommand[]) => void;
};

export type HostCommand = {
  id: string;
  name: string;
  run: () => Promise<void>;
};

type VaultFile = {
  path: string;
  name: string;
  basename: string;
  extension: string;
  content: string;
  stat: { ctime: number; mtime: number; size: number };
};

const NOTES: [string, string][] = [
  ["Genesis 15.md", "The Lord made a covenant with Abram that day.\n"],
  ["Luke 22.md", "This cup is the new covenant in my blood.\n"],
  ["Hebrews 8.md", "He is the mediator of a better covenant.\n"],
];

function paint(el: HTMLElement, spec?: unknown) {
  if (typeof spec === "string") el.className = spec;
  else if (spec && typeof spec === "object") {
    const info = spec as { cls?: string | string[]; text?: string; attr?: Record<string, string>; title?: string };
    if (info.cls) el.className = Array.isArray(info.cls) ? info.cls.join(" ") : info.cls;
    if (info.text) el.textContent = info.text;
    if (info.title) el.title = info.title;
    if (info.attr) {
      for (const [key, value] of Object.entries(info.attr)) el.setAttribute(key, String(value));
    }
  }
  return el;
}

function createEl(tag: string, spec?: unknown) {
  return paint(document.createElement(tag), spec);
}

function createDiv(spec?: unknown) {
  return createEl("div", typeof spec === "string" ? { cls: spec } : spec);
}

function createSpan(spec?: unknown) {
  return createEl("span", typeof spec === "string" ? { cls: spec } : spec);
}

function installDom() {
  const proto = HTMLElement.prototype as HTMLElement & {
    createEl?: (tag: string, spec?: unknown) => HTMLElement;
    __scriptoriumDom?: boolean;
  };
  if (proto.__scriptoriumDom) return;
  proto.createEl = function createElement(tag: string, spec?: unknown) {
    const child = paint(document.createElement(tag), spec);
    this.appendChild(child);
    return child;
  };
  const extra = proto as HTMLElement & Record<string, any>;
  extra.createDiv = function createDivOn(spec?: unknown) {
    return this.createEl!("div", typeof spec === "string" ? { cls: spec } : spec);
  };
  extra.createSpan = function createSpanOn(spec?: unknown) {
    return this.createEl!("span", typeof spec === "string" ? { cls: spec } : spec);
  };
  extra.empty = function empty() {
    this.replaceChildren();
    return this;
  };
  extra.setText = function setText(text: string) {
    this.textContent = text ?? "";
    return this;
  };
  extra.appendText = function appendText(text: string) {
    this.appendChild(document.createTextNode(String(text ?? "")));
    return this;
  };
  extra.addClass = function addClass(name: string) {
    this.classList.add(name);
    return this;
  };
  extra.removeClass = function removeClass(name: string) {
    this.classList.remove(name);
    return this;
  };
  extra.toggleClass = function toggleClass(name: string, force?: boolean) {
    this.classList.toggle(name, force);
    return this;
  };
  extra.hasClass = function hasClass(name: string) {
    return this.classList.contains(name);
  };
  extra.setAttr = function setAttr(name: string, value: string) {
    this.setAttribute(name, String(value));
    return this;
  };
  extra.getAttr = function getAttr(name: string) {
    return this.getAttribute(name);
  };
  extra.setChildrenInPlace = function setChildrenInPlace(nodes: Node[]) {
    this.replaceChildren(...nodes);
    return this;
  };
  const arrayProto = Array.prototype as Array<unknown> & {
    first?: () => unknown;
    last?: () => unknown;
    contains?: (item: unknown) => boolean;
  };
  if (!arrayProto.first) {
    Object.defineProperty(arrayProto, "first", {
      value() {
        return this[0];
      },
      enumerable: false,
    });
  }
  if (!arrayProto.last) {
    Object.defineProperty(arrayProto, "last", {
      value() {
        return this[this.length - 1];
      },
      enumerable: false,
    });
  }
  if (!arrayProto.contains) {
    Object.defineProperty(arrayProto, "contains", {
      value(item: unknown) {
        return this.includes(item);
      },
      enumerable: false,
    });
  }
  const globals = globalThis as typeof globalThis & {
    activeDocument?: Document;
    activeWindow?: Window;
    createDiv?: typeof createDiv;
    createEl?: typeof createEl;
    createSpan?: typeof createSpan;
  };
  globals.activeDocument = document;
  globals.activeWindow = window;
  globals.createDiv = createDiv;
  globals.createEl = createEl;
  globals.createSpan = createSpan;
  proto.__scriptoriumDom = true;
}

class Events {
  private handlers = new Map<string, AnyFn[]>();

  on(name: string, callback: AnyFn) {
    const list = this.handlers.get(name) ?? [];
    list.push(callback);
    this.handlers.set(name, list);
    return { name, callback };
  }

  off(name: string, callback: AnyFn) {
    const list = this.handlers.get(name) ?? [];
    this.handlers.set(
      name,
      list.filter((item) => item !== callback),
    );
  }

  trigger(name: string, ...args: unknown[]) {
    for (const callback of [...(this.handlers.get(name) ?? [])]) callback(...args);
  }
}

class Component extends Events {
  private cleanups: Array<() => void> = [];

  register(cleanup: () => void) {
    this.cleanups.push(cleanup);
  }

  registerEvent(ref: { name?: string; callback?: AnyFn } | undefined) {
    if (ref?.name && ref.callback) {
      const name = ref.name;
      const callback = ref.callback;
      this.register(() => this.off(name, callback));
    }
    return ref;
  }

  addChild<T>(child: T) {
    return child;
  }

  unload() {
    for (const cleanup of this.cleanups) cleanup();
    this.cleanups = [];
  }
}

class Notice {
  constructor(message: unknown) {
    const text = typeof message === "string" ? message : "Notice";
    document.dispatchEvent(new CustomEvent("scriptorium-notice", { detail: text }));
  }
}

class Setting {
  settingEl: HTMLElement;
  controlEl: HTMLElement;
  nameEl: HTMLElement;
  descEl: HTMLElement;

  constructor(containerEl: HTMLElement) {
    this.settingEl = document.createElement("div");
    this.settingEl.className = "setting-item";
    const info = document.createElement("div");
    info.className = "setting-item-info";
    this.nameEl = document.createElement("div");
    this.nameEl.className = "setting-item-name";
    this.descEl = document.createElement("div");
    this.descEl.className = "setting-item-description";
    this.controlEl = document.createElement("div");
    this.controlEl.className = "setting-item-control";
    info.append(this.nameEl, this.descEl);
    this.settingEl.append(info, this.controlEl);
    containerEl.appendChild(this.settingEl);
  }

  setName(name: string) {
    this.nameEl.textContent = name;
    return this;
  }

  setDesc(desc: unknown) {
    this.descEl.replaceChildren();
    if (typeof desc === "string") this.descEl.textContent = desc;
    else if (desc instanceof Node) this.descEl.appendChild(desc);
    return this;
  }

  addDropdown(build: (dropdown: Dropdown) => void) {
    const select = document.createElement("select");
    select.className = "h-11 rounded-card border border-line bg-paper px-2 text-sm";
    const dropdown: Dropdown = {
      addOption(value: string, label: string) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        select.appendChild(option);
        return dropdown;
      },
      setValue(value: string) {
        select.value = value;
        return dropdown;
      },
      onChange(callback: (value: string) => void) {
        select.addEventListener("change", () => callback(select.value));
        return dropdown;
      },
    };
    this.controlEl.appendChild(select);
    build(dropdown);
    return this;
  }

  addToggle(build: (toggle: Toggle) => void) {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.className = "size-5";
    const toggle: Toggle = {
      setValue(value: boolean) {
        input.checked = value;
        return toggle;
      },
      onChange(callback: (value: boolean) => void) {
        input.addEventListener("change", () => callback(input.checked));
        return toggle;
      },
    };
    this.controlEl.appendChild(input);
    build(toggle);
    return this;
  }

  addText(build: (text: TextControl) => void) {
    const input = document.createElement("input");
    input.className = "h-11 w-full rounded-card border border-line bg-paper px-2 text-sm";
    const text = textControl(input);
    this.controlEl.appendChild(input);
    build(text);
    return this;
  }

  addTextArea(build: (text: TextControl) => void) {
    const input = document.createElement("textarea");
    input.className = "min-h-24 w-full rounded-card border border-line bg-paper px-2 py-2 text-sm";
    const text = textControl(input);
    this.controlEl.appendChild(input);
    build(text);
    return this;
  }
}

function textControl(input: HTMLInputElement | HTMLTextAreaElement): TextControl {
  const text: TextControl = {
    setValue(value: string) {
      input.value = value;
      return text;
    },
    setPlaceholder(value: string) {
      input.placeholder = value;
      return text;
    },
    onChange(callback: (value: string) => void) {
      input.addEventListener("input", () => callback(input.value));
      return text;
    },
    inputEl: input,
  };
  return text;
}

type Dropdown = {
  addOption: (value: string, label: string) => Dropdown;
  setValue: (value: string) => Dropdown;
  onChange: (callback: (value: string) => void) => Dropdown;
};

type Toggle = {
  setValue: (value: boolean) => Toggle;
  onChange: (callback: (value: boolean) => void) => Toggle;
};

type TextControl = {
  setValue: (value: string) => TextControl;
  setPlaceholder: (value: string) => TextControl;
  onChange: (callback: (value: string) => void) => TextControl;
  inputEl: HTMLInputElement | HTMLTextAreaElement;
};

class PluginSettingTab {
  app: HostApp;
  containerEl: HTMLElement;
  plugin: Plugin;

  constructor(app: HostApp, plugin: Plugin) {
    this.app = app;
    this.containerEl = document.createElement("div");
    this.plugin = plugin;
  }

  display() {}
  hide() {}
}

class Menu {
  addItem(build: (item: MenuItem) => void) {
    const item: MenuItem = {
      setTitle() {
        return item;
      },
      setIcon() {
        return item;
      },
      setSection() {
        return item;
      },
      onClick() {
        return item;
      },
    };
    build(item);
    return this;
  }
  showAtMouseEvent() {}
  showAtPosition() {}
}

type MenuItem = {
  setTitle: (title: string) => MenuItem;
  setIcon: (icon: string) => MenuItem;
  setSection: (section: string) => MenuItem;
  onClick: (callback: () => void) => MenuItem;
};

class ItemView extends Component {
  app: HostApp;
  leaf: WorkspaceLeaf;
  containerEl: HTMLElement;
  contentEl: HTMLElement;

  constructor(leaf: WorkspaceLeaf) {
    super();
    this.leaf = leaf;
    this.app = leaf.app;
    this.containerEl = document.createElement("div");
    this.containerEl.className = "obsidian-view";
    this.contentEl = document.createElement("div");
    this.contentEl.className = "view-content";
    this.containerEl.appendChild(this.contentEl);
  }

  getViewType() {
    return "item";
  }

  getDisplayText() {
    return "View";
  }

  getIcon() {
    return "dot";
  }

  async onOpen() {}
  async onClose() {}
}

class WorkspaceLeaf {
  app: HostApp;
  view: ItemView | null = null;
  containerEl: HTMLElement;

  constructor(app: HostApp) {
    this.app = app;
    this.containerEl = document.createElement("div");
  }

  async setViewState(state: { type: string }) {
    const factory = this.app.viewFactories.get(state.type);
    if (!factory) return;
    this.view = factory(this);
    await this.view.onOpen?.();
    this.app.hooks.view.replaceChildren(this.view.containerEl);
  }

  getViewState() {
    return { type: this.view?.getViewType() ?? "empty", state: {} };
  }

  async openFile(file: VaultFile) {
    this.app.active = file;
    this.app.workspace.trigger("file-open", file);
    this.app.hooks.onNote(file.path, file.content);
  }

  detach() {}
}

class Plugin extends Component {
  app: HostApp;
  manifest: PluginManifest;

  constructor(app: HostApp, manifest: PluginManifest) {
    super();
    this.app = app;
    this.manifest = manifest;
  }

  async onload() {}
  onunload() {}

  async loadData() {
    try {
      const raw = localStorage.getItem(`scriptorium-plugin:${this.manifest.id}`);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  async saveData(data: unknown) {
    localStorage.setItem(`scriptorium-plugin:${this.manifest.id}`, JSON.stringify(data));
  }

  addCommand(command: { id: string; name: string; callback?: AnyFn; editorCallback?: AnyFn }) {
    this.app.commands.push(command);
  }

  addRibbonIcon(icon: string, title: string, callback: AnyFn) {
    this.addCommand({ id: `ribbon-${icon}`, name: title, callback });
    return document.createElement("div");
  }

  addSettingTab(tab: PluginSettingTab) {
    this.app.settingTabs.push(tab);
  }

  registerView(type: string, factory: (leaf: WorkspaceLeaf) => ItemView) {
    this.app.viewFactories.set(type, factory);
  }

  registerMarkdownCodeBlockProcessor(language: string, processor: AnyFn) {
    this.app.processors.push({ language, processor });
  }

  registerMarkdownPostProcessor(processor: AnyFn) {
    this.app.postProcessors.push(processor);
  }

  registerHoverLinkSource() {}
  registerObsidianProtocolHandler() {}
  addStatusBarItem() {
    return document.createElement("div");
  }
}

class HostApp {
  vault: Vault;
  workspace: Workspace;
  metadataCache: {
    getFileCache: (file?: VaultFile) => { tags: never[]; frontmatter: null };
    getFirstLinkpathDest: (link: string) => VaultFile | null;
  };
  plugins = {
    plugins: {} as Record<string, unknown>,
    enabledPlugins: new Set<string>(),
    getPlugin(id: string) {
      return this.plugins[id] ?? null;
    },
  };
  internalPlugins = { getEnabledPluginById: (_id: string) => null };
  fileManager = { generateMarkdownLink: (file: VaultFile) => `[[${file.basename}]]` };
  keymap = { pushScope() {}, popScope() {} };
  dragManager = { dragFile: () => ({}), onDragStart: () => {} };
  commands: { id: string; name: string; callback?: AnyFn; editorCallback?: AnyFn }[] = [];
  settingTabs: PluginSettingTab[] = [];
  viewFactories = new Map<string, (leaf: WorkspaceLeaf) => ItemView>();
  processors: { language: string; processor: AnyFn }[] = [];
  postProcessors: AnyFn[] = [];
  active: VaultFile;
  hooks: HostHooks;
  moduleApi: object | null = null;

  constructor(vault: Vault, hooks: HostHooks) {
    this.vault = vault;
    this.hooks = hooks;
    this.active = vault.files[0];
    this.workspace = new Workspace(this);
    this.metadataCache = {
      getFileCache: () => ({ tags: [], frontmatter: null }),
      getFirstLinkpathDest: (link: string) => {
        const name = link.replace(/\.md$/, "");
        return this.vault.files.find((file) => file.path === link || file.basename === name) ?? null;
      },
    };
  }
}

class Vault extends Events {
  files: VaultFile[];

  constructor() {
    super();
    const now = Date.now();
    this.files = NOTES.map(([path, content]) => ({
      path,
      name: path,
      basename: path.replace(/\.md$/, ""),
      extension: "md",
      content,
      stat: { ctime: now, mtime: now, size: content.length },
    }));
  }

  getName() {
    return "Scriptorium";
  }

  getFiles() {
    return this.files;
  }

  getMarkdownFiles() {
    return this.files.filter((file) => file.extension === "md");
  }

  getAbstractFileByPath(path: string) {
    return this.files.find((file) => file.path === path) ?? null;
  }

  getFileByPath(path: string) {
    return this.getAbstractFileByPath(path);
  }

  async read(file: VaultFile) {
    return file.content;
  }

  async cachedRead(file: VaultFile) {
    return file.content;
  }

  async modify(file: VaultFile, content: string) {
    file.content = content;
    file.stat.mtime = Date.now();
    this.trigger("modify", file);
  }
}

class Workspace extends Events {
  app: HostApp;
  leaves: WorkspaceLeaf[] = [];

  constructor(app: HostApp) {
    super();
    this.app = app;
  }

  getActiveFile() {
    return this.app.active;
  }

  getLeaf() {
    const leaf = new WorkspaceLeaf(this.app);
    this.leaves.push(leaf);
    return leaf;
  }

  getLeftLeaf() {
    return this.getLeaf();
  }

  getRightLeaf() {
    return this.getLeaf();
  }

  async revealLeaf() {}

  detachLeavesOfType(type: string) {
    this.leaves = this.leaves.filter((leaf) => leaf.view?.getViewType() !== type);
  }

  getLeavesOfType(type: string) {
    return this.leaves.filter((leaf) => leaf.view?.getViewType() === type);
  }

  getActiveViewOfType(kind: new (...args: never[]) => unknown) {
    return this.leaves.map((leaf) => leaf.view).find((view) => view instanceof kind) ?? null;
  }

  onLayoutReady(callback: () => void) {
    queueMicrotask(callback);
  }

  async openLinkText(link: string) {
    const file = this.app.metadataCache.getFirstLinkpathDest(link);
    if (!file) return;
    this.app.active = file;
    this.trigger("file-open", file);
    this.app.hooks.onNote(file.path, file.content);
  }
}

const icons = new Map<string, string>();

function setIcon(el: HTMLElement, iconId: string) {
  el.replaceChildren();
  const raw = icons.get(iconId);
  if (!raw) return;
  const parsed = new DOMParser().parseFromString(raw, "image/svg+xml");
  const svg = parsed.querySelector("svg");
  if (svg && !parsed.querySelector("parsererror")) el.appendChild(document.importNode(svg, true));
}

function setTooltip(el: HTMLElement, text: string) {
  el.title = text;
}

function addIcon(iconId: string, svg: string) {
  icons.set(iconId, svg);
}

async function requestUrl(input: string | { url: string; method?: string }) {
  const url = typeof input === "string" ? input : input.url;
  const method = typeof input === "string" ? "GET" : (input.method ?? "GET");
  const result = await proxyPluginRequest({ data: { url, method } });
  return {
    status: result.status,
    text: result.text,
    json: (() => {
      try {
        return JSON.parse(result.text);
      } catch {
        return null;
      }
    })(),
    headers: {},
  };
}

const MarkdownRenderer = {
  async render(_app: HostApp, markdown: string, el: HTMLElement) {
    el.replaceChildren();
    const block = document.createElement("div");
    block.style.whiteSpace = "pre-wrap";
    block.textContent = markdown;
    el.appendChild(block);
  },
};

function obsidianApi(app: HostApp) {
  if (app.moduleApi) return app.moduleApi;
  const api = {
    Plugin,
    PluginSettingTab,
    Setting,
    Notice,
    Menu,
    ItemView,
    WorkspaceLeaf,
    Component,
    Events,
    createEl,
    createDiv,
    createSpan,
    TFile: class TFile {},
    TFolder: class TFolder {},
    TAbstractFile: class TAbstractFile {},
    MarkdownRenderer,
    requestUrl,
    normalizePath: (path: string) => path,
    addIcon,
    setIcon,
    setTooltip,
    getIcon: () => null,
    Platform: { isDesktop: true, isMobile: false, isMacOS: false },
    apiVersion: "1.7.7",
    moment: (value?: unknown) => ({
      format: () => (value instanceof Date ? value.toDateString() : String(value ?? "")),
      startOf: () => ({ valueOf: () => Date.now() }),
      valueOf: () => Date.now(),
    }),
    Scope: class Scope {},
    Keymap: { isModEvent: () => false },
  };
  app.moduleApi = new Proxy(api, {
    get(target, prop) {
      if (prop in target) return target[prop as keyof typeof target];
      if (prop === "__esModule") return true;
      const Missing = class MissingApi {};
      return Missing;
    },
  });
  return app.moduleApi;
}

function execute(code: string, app: HostApp, manifest: PluginManifest) {
  const module = { exports: {} as { default?: new (app: HostApp, manifest: PluginManifest) => Plugin } };
  const require = (id: string) => {
    if (id === "obsidian" || id.startsWith("obsidian/")) return obsidianApi(app);
    if (id.includes("front-matter")) return { getApiSafe: () => null };
    throw new Error(`This plugin also loads “${id}”, which this host does not provide.`);
  };
  const runner = new Function("require", "module", "exports", code) as (
    require: (id: string) => unknown,
    module: { exports: unknown },
    exports: unknown,
  ) => void;
  runner(require, module, module.exports);
  app.plugins.enabledPlugins.add(manifest.id);
  const Exported =
    module.exports.default ?? (module.exports as unknown as new (app: HostApp, manifest: PluginManifest) => Plugin);
  return new Exported(app, manifest);
}

function editorFor(app: HostApp) {
  const file = app.active;
  const touch = () => app.hooks.onNote(file.path, file.content);
  return {
    getValue: () => file.content,
    setValue: (value: string) => {
      file.content = value;
      touch();
    },
    replaceSelection: (value: string) => {
      file.content = `${file.content.replace(/\s*$/, "")}\n\n${value}`;
      touch();
    },
    replaceRange: (value: string) => {
      file.content += value;
      touch();
    },
    getSelection: () => "",
    getCursor: () => ({ line: 0, ch: 0 }),
    setCursor: () => {},
    somethingSelected: () => false,
    focus: () => {},
    refresh: () => {},
  };
}

export async function runMarketplacePlugin(
  bundle: { manifest: PluginManifest; code: string; css: string },
  hooks: HostHooks,
) {
  installDom();
  const noticeListener = (event: Event) => {
    hooks.onNotice(String((event as CustomEvent).detail ?? ""));
  };
  document.addEventListener("scriptorium-notice", noticeListener);
  const style = document.createElement("style");
  style.textContent = bundle.css;
  document.head.appendChild(style);
  const app = new HostApp(new Vault(), hooks);
  const plugin = execute(bundle.code, app, bundle.manifest);
  await plugin.onload?.();
  for (const type of app.viewFactories.keys()) {
    if (app.workspace.getLeavesOfType(type).length) continue;
    const leaf = app.workspace.getLeaf();
    await leaf.setViewState({ type });
  }
  let last = app.vault.files[0];
  for (const file of app.vault.getMarkdownFiles()) {
    app.active = file;
    last = file;
    app.workspace.trigger("file-open", file);
  }
  hooks.onNote(last.path, last.content);
  const tab = app.settingTabs[0];
  if (tab) {
    tab.containerEl = hooks.settings;
    try {
      tab.display();
    } catch (err) {
      hooks.onNotice(err instanceof Error ? err.message : "Settings did not open.");
    }
  }
  hooks.onCommands(
    app.commands.map((command) => ({
      id: command.id,
      name: command.name,
      run: async () => {
        if (command.editorCallback) await command.editorCallback(editorFor(app), null);
        else if (command.callback) await command.callback();
      },
    })),
  );
  return () => {
    plugin.onunload?.();
    style.remove();
    document.removeEventListener("scriptorium-notice", noticeListener);
    hooks.view.replaceChildren();
    hooks.settings.replaceChildren();
  };
}
